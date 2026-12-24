import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const orgId = session.organizationId || "org_digislash_master";

    const [org, reps] = await Promise.all([
      prisma.organization.findUnique({ where: { id: orgId } }),
      prisma.user.findMany({
        where: { active: true, organizationId: orgId },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          points: true,
          hourlyRateUsd: true,
          timeEntries: {
            select: {
              startedAt: true,
              endedAt: true,
              durationSec: true,
              billable: true,
              hourlyRateUsd: true,
            },
          },
          leads: {
            select: {
              id: true,
              name: true,
              company: true,
              dealValue: true,
              stage: true,
              firstContactAt: true,
              speedToLeadSeconds: true,
              createdAt: true,
            },
          },
        },
        orderBy: { points: "desc" },
      }),
    ]);

    const tier1Pct = org?.tier1Rate ?? 12;
    const tier2Pct = org?.tier2Rate ?? 10;
    const tier3Pct = org?.tier3Rate ?? 8;
    const bonusMultiplier = org?.bonusMultiplier ?? 5;
    const slaTargetMinutes = org?.slaTargetMinutes ?? 5;
    const slaTargetSec = slaTargetMinutes * 60;

    const custom = (org?.customSettings && typeof org.customSettings === "object"
      ? (org.customSettings as Record<string, any>)
      : {}) || {};
    const approvedPayouts: Record<string, { approvedAt: string; amount: number; approvedBy: string }> =
      custom.approvedPayouts || {};

    const repCommissions = reps.map((rep) => {
      const wonLeads = rep.leads.filter((l) => l.stage === "WON");
      const totalRevenue = wonLeads.reduce((acc, l) => acc + (l.dealValue || 0), 0);

      // Dynamic SLA Compliance using Organization's slaTargetMinutes
      const contactedLeads = rep.leads.filter((l) => l.speedToLeadSeconds !== null);
      const underTargetCount = contactedLeads.filter((l) => (l.speedToLeadSeconds || 0) <= slaTargetSec).length;
      const slaComplianceRate =
        contactedLeads.length > 0
          ? Math.round((underTargetCount / contactedLeads.length) * 100)
          : 100;

      // Dynamic Tier Rates from Organization Settings
      let tier = "Tier 3 Standard";
      let ratePct = tier3Pct;
      let tierBadge = "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";

      if (rep.points >= 500 || (slaComplianceRate >= 80 && wonLeads.length >= 3)) {
        tier = "Tier 1 Elite";
        ratePct = tier1Pct;
        tierBadge = "bg-amber-500/10 text-amber-400 border-amber-500/20";
      } else if (rep.points >= 300 || slaComplianceRate >= 60) {
        tier = "Tier 2 Pro";
        ratePct = tier2Pct;
        tierBadge = "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";
      }

      const commissionRate = ratePct / 100;
      const commissionEarned = Math.round(totalRevenue * commissionRate);
      const pendingBonus = Math.round(rep.points * bonusMultiplier);

      // Sync tracked billable hours from TimeSlash
      const trackedSec = (rep.timeEntries || []).reduce((acc, te) => {
        if (!te.billable) return acc;
        const sec = te.endedAt
          ? te.durationSec
          : Math.max(0, Math.floor((Date.now() - new Date(te.startedAt).getTime()) / 1000));
        return acc + sec;
      }, 0);
      const trackedHours = Number((trackedSec / 3600).toFixed(2));
      const hourlyEarnings = Number(
        (rep.timeEntries || []).reduce((acc, te) => {
          if (!te.billable) return acc;
          const sec = te.endedAt
            ? te.durationSec
            : Math.max(0, Math.floor((Date.now() - new Date(te.startedAt).getTime()) / 1000));
          return acc + (sec / 3600) * (te.hourlyRateUsd || rep.hourlyRateUsd || 8);
        }, 0).toFixed(2)
      );

      const approval = approvedPayouts[rep.id] || null;

      return {
        id: rep.id,
        name: rep.name,
        email: rep.email,
        role: rep.role,
        points: rep.points,
        hourlyRateUsd: rep.hourlyRateUsd ?? 8,
        trackedHours,
        hourlyEarnings,
        tier,
        tierBadge,
        ratePct,
        commissionRate: `${ratePct}%`,
        dealsWonCount: wonLeads.length,
        totalRevenueWon: totalRevenue,
        commissionEarned,
        pendingBonus,
        totalPayout: Number((commissionEarned + pendingBonus + hourlyEarnings).toFixed(2)),
        slaComplianceRate: `${slaComplianceRate}%`,
        recentWonDeals: wonLeads.slice(0, 3),
        approved: Boolean(approval),
        approvedAt: approval?.approvedAt || null,
        approvedBy: approval?.approvedBy || null,
        approvedAmount: approval?.amount ?? null,
      };
    });

    const totalAgencyWon = repCommissions.reduce((a, b) => a + b.totalRevenueWon, 0);
    const totalCommissionsEarned = repCommissions.reduce((a, b) => a + b.totalPayout, 0);
    const avgCommissionRate =
      repCommissions.length > 0
        ? (repCommissions.reduce((a, b) => a + b.ratePct, 0) / repCommissions.length).toFixed(1)
        : String(tier3Pct);

    return NextResponse.json({
      totalAgencyWon,
      totalCommissionsEarned,
      avgCommissionRate: `${avgCommissionRate}%`,
      canApprove: session.role === "ADMIN" || session.role === "MANAGER",
      rates: {
        tier1Rate: tier1Pct,
        tier2Rate: tier2Pct,
        tier3Rate: tier3Pct,
        bonusMultiplier,
        slaTargetMinutes,
      },
      repCommissions,
    });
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
    if (session.role === "REP") {
      return NextResponse.json(
        { error: "Forbidden: Only Admin or Manager can approve payouts" },
        { status: 403 }
      );
    }
    const orgId = session.organizationId || "org_digislash_master";
    const { repId, amount, revoke } = await req.json();

    if (!repId) {
      return NextResponse.json({ error: "repId is required" }, { status: 400 });
    }

    const rep = await prisma.user.findFirst({
      where: { id: repId, organizationId: orgId },
      select: { id: true, name: true },
    });
    if (!rep) {
      return NextResponse.json({ error: "Team member not found in this organization" }, { status: 404 });
    }

    const org = await prisma.organization.findUnique({ where: { id: orgId } });
    const existingCustom = (org?.customSettings && typeof org.customSettings === "object"
      ? (org.customSettings as Record<string, any>)
      : {}) || {};
    const approvedPayouts: Record<string, any> = { ...(existingCustom.approvedPayouts || {}) };

    if (revoke) {
      delete approvedPayouts[repId];
    } else {
      approvedPayouts[repId] = {
        approvedAt: new Date().toISOString(),
        amount: Number(amount) || 0,
        approvedBy: session.name,
      };
    }

    await prisma.organization.update({
      where: { id: orgId },
      data: {
        customSettings: {
          ...existingCustom,
          approvedPayouts,
        },
      },
    });

    return NextResponse.json({
      ok: true,
      repId,
      approved: !revoke,
      record: approvedPayouts[repId] || null,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
