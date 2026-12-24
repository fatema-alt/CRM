import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const orgId = session.organizationId || "org_digislash_master";
    const orgFilter = { organizationId: orgId };

    const [
      org,
      totalLeads,
      wonLeads,
      pipelineLeads,
      urgentTasks,
      recentActivities,
      topReps,
      priorityTasks,
      urgentLead,
      leadsWithContactSpeed,
    ] = await Promise.all([
      prisma.organization.findUnique({
        where: { id: orgId },
        select: { name: true, website: true, slaTargetMinutes: true, slaBonusPoints: true },
      }),
      prisma.lead.count({ where: orgFilter }),
      prisma.lead.findMany({ where: { ...orgFilter, stage: "WON" } }),
      prisma.lead.findMany({ where: { ...orgFilter, stage: { notIn: ["WON", "LOST"] } } }),
      prisma.task.count({ where: { ...orgFilter, priority: "URGENT", status: { not: "COMPLETED" } } }),
      prisma.activity.findMany({
        where: { lead: { organizationId: orgId } },
        take: 8,
        orderBy: { createdAt: "desc" },
        include: { lead: { select: { name: true, channel: true } } },
      }),
      prisma.user.findMany({
        where: { ...orgFilter, active: true },
        select: {
          id: true,
          name: true,
          points: true,
          dealsWonCount: true,
          totalRevenueWon: true,
          avgResponseMin: true,
        },
        orderBy: { points: "desc" },
        take: 3,
      }),
      prisma.task.findMany({
        where: { ...orgFilter, status: { not: "COMPLETED" } },
        orderBy: [{ priority: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
        take: 4,
        include: {
          lead: { select: { id: true, name: true, company: true, channel: true } },
          assignedTo: { select: { id: true, name: true } },
        },
      }),
      prisma.lead.findFirst({
        where: { ...orgFilter, stage: "NEW_LEAD", firstContactAt: null },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          company: true,
          channel: true,
          createdAt: true,
          assignedTo: { select: { name: true } },
        },
      }),
      prisma.lead.findMany({
        where: { ...orgFilter, speedToLeadSeconds: { not: null } },
        select: { speedToLeadSeconds: true },
      }),
    ]);

    const totalWonRevenue = wonLeads.reduce((acc, lead) => acc + (lead.dealValue || 0), 0);
    const activePipelineValue = pipelineLeads.reduce((acc, lead) => acc + (lead.dealValue || 0), 0);
    const conversionRate = totalLeads > 0 ? ((wonLeads.length / totalLeads) * 100).toFixed(1) : "0.0";

    const avgSeconds =
      leadsWithContactSpeed.length > 0
        ? Math.round(
            leadsWithContactSpeed.reduce((a, b) => a + (b.speedToLeadSeconds || 0), 0) /
              leadsWithContactSpeed.length
          )
        : 0;

    const avgMinutes = leadsWithContactSpeed.length > 0 ? `${(avgSeconds / 60).toFixed(1)}m` : "—";

    return NextResponse.json({
      orgName: org?.name || "DigiSlash Agency",
      orgWebsite: org?.website || "digislashagency.com",
      slaTargetMinutes: org?.slaTargetMinutes || 5,
      slaBonusPoints: org?.slaBonusPoints ?? 25,
      totalLeads,
      wonDealsCount: wonLeads.length,
      totalWonRevenue,
      activePipelineValue,
      conversionRate: `${conversionRate}%`,
      avgResponseTime: avgMinutes,
      urgentTasks,
      recentActivities,
      topReps,
      priorityTasks,
      urgentLead,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
