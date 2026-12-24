import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { WIN_POINTS } from "@/lib/scoring";

export async function GET(
  req: NextRequest,
  { params }: { params: { token: string } }
) {
  try {
    const proposal = await prisma.proposal.findUnique({
      where: { publicToken: params.token },
      include: {
        lead: {
          select: {
            name: true,
            email: true,
            company: true,
            phone: true,
          },
        },
      },
    });

    if (!proposal) {
      return NextResponse.json({ error: "Proposal not found" }, { status: 404 });
    }

    return NextResponse.json(proposal);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// Client Signs and Accepts the Proposal
export async function POST(
  req: NextRequest,
  { params }: { params: { token: string } }
) {
  try {
    const body = await req.json();
    const { signatureName } = body;

    if (!signatureName) {
      return NextResponse.json({ error: "Signature name is required" }, { status: 400 });
    }

    const proposal = await prisma.proposal.findUnique({
      where: { publicToken: params.token },
      include: { lead: true },
    });

    if (!proposal) {
      return NextResponse.json({ error: "Proposal not found" }, { status: 404 });
    }

    if (proposal.status === "ACCEPTED") {
      return NextResponse.json({ message: "Proposal already accepted", proposal });
    }

    // 1. Update Proposal to ACCEPTED
    const updatedProposal = await prisma.proposal.update({
      where: { id: proposal.id },
      data: {
        status: "ACCEPTED",
        signedName: signatureName,
        acceptedAt: new Date(),
      },
    });

    // 2. Automatically advance linked Lead to WON 🏆 and record revenue
    const updatedLead = await prisma.lead.update({
      where: { id: proposal.leadId },
      data: {
        stage: "WON",
        dealValue: proposal.totalAmount,
      },
    });

    // 3. Award +100 Win Points to the assigned sales rep
    if (proposal.lead.assignedToId) {
      await prisma.user.update({
        where: { id: proposal.lead.assignedToId },
        data: {
          points: { increment: WIN_POINTS.DEAL_WON },
          dealsWonCount: { increment: 1 },
          totalRevenueWon: { increment: proposal.totalAmount },
        },
      });
    }

    // 4. Log celebratory Activity
    await prisma.activity.create({
      data: {
        type: "STATUS_CHANGE",
        title: `🏆 Client Signed & Accepted Proposal!`,
        description: `Signed by: "${signatureName}". Closed Revenue: $${proposal.totalAmount}`,
        leadId: proposal.leadId,
        userId: proposal.lead.assignedToId,
      },
    });

    // 5. Complete any active proposal tasks
    await prisma.task.updateMany({
      where: { leadId: proposal.leadId, status: "TODO" },
      data: { status: "COMPLETED", completedAt: new Date() },
    });

    return NextResponse.json({
      success: true,
      message: "Proposal signed and deal closed won!",
      proposal: updatedProposal,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
