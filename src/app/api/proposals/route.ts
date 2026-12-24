import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const orgId = session.organizationId || "org_digislash_master";

    const { searchParams } = new URL(req.url);
    const leadId = searchParams.get("leadId");

    const where: any = { organizationId: orgId };
    if (leadId) where.leadId = leadId;

    const proposals = await prisma.proposal.findMany({
      where,
      include: {
        lead: {
          select: {
            id: true,
            name: true,
            company: true,
            email: true,
            dealValue: true,
            stage: true,
            assignedTo: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(proposals);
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

    const body = await req.json();
    const { leadId, title, items, totalAmount } = body;

    if (!leadId || !title || !items) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const lead = await prisma.lead.findFirst({
      where: { id: leadId, organizationId: orgId },
      select: { id: true, assignedToId: true },
    });
    if (!lead) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const calculatedTotal =
      totalAmount ||
      items.reduce((acc: number, item: any) => acc + (Number(item.total) || 0), 0);

    const proposal = await prisma.proposal.create({
      data: {
        leadId,
        title,
        items,
        totalAmount: calculatedTotal,
        status: "SENT",
        organizationId: orgId,
      },
      include: {
        lead: true,
      },
    });

    // Update lead stage to PROPOSAL_SENT and update deal value
    await prisma.lead.update({
      where: { id: leadId },
      data: {
        stage: "PROPOSAL_SENT",
        dealValue: calculatedTotal,
      },
    });

    // Log Activity
    await prisma.activity.create({
      data: {
        type: "PROPOSAL",
        title: `📑 Proposal Generated: "${title}"`,
        description: `Value: $${calculatedTotal}. Live Client URL: /quote/${proposal.publicToken}`,
        leadId,
        userId: proposal.lead.assignedToId || session.id,
      },
    });

    return NextResponse.json(proposal, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
