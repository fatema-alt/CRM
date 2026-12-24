import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

// GET all conversation threads grouped by lead
export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const orgFilter = { organizationId: session.organizationId || "org_digislash_master" };

    const leadsWithMessages = await prisma.lead.findMany({
      where: {
        ...orgFilter,
        messages: { some: {} },
      },
      include: {
        assignedTo: { select: { id: true, name: true } },
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    // Also get leads that have channels like WHATSAPP or WEBSITE even if no messages yet
    const otherLeads = await prisma.lead.findMany({
      where: {
        ...orgFilter,
        id: { notIn: leadsWithMessages.map((l) => l.id) },
        channel: { in: ["WHATSAPP", "WEBSITE", "FACEBOOK"] },
      },
      include: {
        assignedTo: { select: { id: true, name: true } },
        messages: true,
      },
      take: 5,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json([...leadsWithMessages, ...otherLeads]);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST a reply to a lead in the unified inbox
export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const orgId = session.organizationId || "org_digislash_master";

    const body = await req.json();
    const { leadId, text, channel = "WHATSAPP" } = body;

    if (!leadId || !text) {
      return NextResponse.json({ error: "leadId and text are required" }, { status: 400 });
    }

    const lead = await prisma.lead.findFirst({
      where: { id: leadId, organizationId: orgId },
      select: { id: true },
    });
    if (!lead) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const message = await prisma.message.create({
      data: {
        leadId,
        text,
        sender: "AGENT",
        channel,
        userId: session.id,
        organizationId: orgId,
      },
    });

    // Log touchpoint in lead activity timeline
    await prisma.activity.create({
      data: {
        type: channel === "WHATSAPP" ? "WHATSAPP" : "EMAIL",
        title: `Outbound ${channel} Message Logged`,
        description: text.length > 80 ? text.substring(0, 80) + "..." : text,
        leadId,
        userId: session.id,
      },
    });

    await prisma.lead.update({
      where: { id: leadId },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json(message, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
