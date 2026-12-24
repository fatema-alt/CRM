import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { WIN_POINTS } from "@/lib/scoring";
import { getSession } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const orgId = session.organizationId || "org_digislash_master";

    const id = params.id;
    const body = await req.json();

    const [existing, org] = await Promise.all([
      prisma.lead.findFirst({
        where: { id, organizationId: orgId },
        include: { assignedTo: true },
      }),
      prisma.organization.findUnique({
        where: { id: orgId },
        select: { slaTargetMinutes: true, slaBonusPoints: true, wonBonusPoints: true },
      }),
    ]);

    if (!existing) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const slaTargetSec = (org?.slaTargetMinutes || 5) * 60;
    const slaBonusPts = org?.slaBonusPoints ?? WIN_POINTS.SPEED_LEAD_UNDER_5_MIN;
    const wonBonusPts = org?.wonBonusPoints ?? WIN_POINTS.DEAL_WON;

    const updateData: any = {};
    if (body.stage) updateData.stage = body.stage;
    if (body.dealValue !== undefined) updateData.dealValue = Number(body.dealValue);
    if (body.notes !== undefined) updateData.notes = body.notes;
    if (body.stageChecklist !== undefined) updateData.stageChecklist = body.stageChecklist;
    if (body.assignedToId !== undefined) {
      if (body.assignedToId) {
        const rep = await prisma.user.findFirst({
          where: { id: body.assignedToId, organizationId: orgId, active: true },
          select: { id: true },
        });
        if (!rep) {
          return NextResponse.json({ error: "Assignee not found in organization" }, { status: 400 });
        }
        updateData.assignedToId = rep.id;
      } else {
        updateData.assignedToId = null;
      }
    }

    // Track first contact speed & award points
    if (body.action === "MARK_CONTACTED" && !existing.firstContactAt) {
      const now = new Date();
      const secondsToLead = Math.floor((now.getTime() - new Date(existing.createdAt).getTime()) / 1000);
      updateData.firstContactAt = now;
      updateData.speedToLeadSeconds = secondsToLead;
      updateData.slaBreached = secondsToLead > slaTargetSec;

      // Award speed-to-lead points to assigned rep
      if (existing.assignedToId) {
        const bonus = secondsToLead <= slaTargetSec ? slaBonusPts : WIN_POINTS.SPEED_LEAD_UNDER_15_MIN;
        await prisma.user.update({
          where: { id: existing.assignedToId },
          data: {
            points: { increment: bonus },
          },
        });
      }

      await prisma.activity.create({
        data: {
          type: "CALL",
          title: `First contact completed in ${Math.round(secondsToLead / 60)}m`,
          description: `Speed-to-lead SLA: ${secondsToLead <= slaTargetSec ? `PASSED (Under ${org?.slaTargetMinutes || 5}m)` : "BREACHED"}`,
          leadId: id,
          userId: existing.assignedToId || session.id,
        },
      });
    }

    // If deal won: award big win points and update rep stats
    if (body.stage === "WON" && existing.stage !== "WON") {
      if (existing.assignedToId) {
        await prisma.user.update({
          where: { id: existing.assignedToId },
          data: {
            points: { increment: wonBonusPts },
            dealsWonCount: { increment: 1 },
            totalRevenueWon: { increment: updateData.dealValue ?? existing.dealValue },
          },
        });
      }

      await prisma.activity.create({
        data: {
          type: "STATUS_CHANGE",
          title: "🎉 Deal Marked WON!",
          description: `Revenue: $${updateData.dealValue ?? existing.dealValue}`,
          leadId: id,
          userId: existing.assignedToId || session.id,
        },
      });
    } else if (body.stage && body.stage !== existing.stage) {
      await prisma.activity.create({
        data: {
          type: "STATUS_CHANGE",
          title: `Stage changed to ${body.stage}`,
          leadId: id,
          userId: existing.assignedToId || session.id,
        },
      });
    }

    const updated = await prisma.lead.update({
      where: { id },
      data: updateData,
      include: {
        assignedTo: true,
        tasks: true,
        activities: { orderBy: { createdAt: "desc" }, take: 5 },
      },
    });

    return NextResponse.json(updated);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role === "REP") {
      return NextResponse.json({ error: "Forbidden: Only Admin or Manager can delete leads" }, { status: 403 });
    }
    const orgId = session.organizationId || "org_digislash_master";

    const existing = await prisma.lead.findFirst({
      where: { id: params.id, organizationId: orgId },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    await prisma.lead.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
