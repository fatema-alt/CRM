import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { calculateLeadScore } from "@/lib/scoring";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const orgId = session.organizationId || "org_digislash_master";

    const { searchParams } = new URL(req.url);
    const stage = searchParams.get("stage");
    const channel = searchParams.get("channel");
    const search = searchParams.get("search");

    const where: any = { organizationId: orgId };
    if (stage) where.stage = stage;
    if (channel) where.channel = channel;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { company: { contains: search, mode: "insensitive" } },
      ];
    }

    const leads = await prisma.lead.findMany({
      where,
      include: {
        assignedTo: { select: { id: true, name: true, email: true, points: true } },
        tasks: { orderBy: { createdAt: "desc" }, take: 3 },
        activities: { orderBy: { createdAt: "desc" }, take: 2 },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(leads);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const orgId = session.organizationId || "org_digislash_master";

    const data = await req.json();
    const score = calculateLeadScore(data);

    let assignedToId: string | null = data.assignedToId || null;
    if (assignedToId) {
      const validRep = await prisma.user.findFirst({
        where: { id: assignedToId, organizationId: orgId, active: true },
        select: { id: true },
      });
      assignedToId = validRep ? validRep.id : null;
    }

    const lead = await prisma.lead.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        company: data.company,
        channel: data.channel || "MANUAL",
        source: data.source || "Manual Entry",
        stage: data.stage || "NEW_LEAD",
        dealValue: Number(data.dealValue) || 0,
        score,
        notes: data.notes,
        organizationId: orgId,
        assignedToId,
      },
      include: { assignedTo: true },
    });

    // Create follow up task scoped to the same organization
    await prisma.task.create({
      data: {
        title: `Follow up: ${lead.name}`,
        description: lead.notes || "Qualify deal requirements",
        priority: "HIGH",
        status: "TODO",
        dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24),
        leadId: lead.id,
        assignedToId: lead.assignedToId,
        organizationId: orgId,
      },
    });

    return NextResponse.json(lead, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
