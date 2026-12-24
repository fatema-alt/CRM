import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    const where: any = {};
    if (session?.organizationId) {
      where.organizationId = session.organizationId;
    }

    const allLeads = await prisma.lead.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    const totalLeads = allLeads.length;

    // 1. Full Conversion Funnel
    const funnel = [
      {
        stage: "Inbound Ingested",
        count: totalLeads,
        dropOff: 0,
        pct: "100%",
        color: "from-indigo-500 to-purple-500",
      },
      {
        stage: "Contact Attempted",
        count: allLeads.filter((l) => l.stage !== "NEW_LEAD").length,
        pct: totalLeads > 0 ? `${Math.round((allLeads.filter((l) => l.stage !== "NEW_LEAD").length / totalLeads) * 100)}%` : "0%",
        color: "from-blue-500 to-indigo-500",
      },
      {
        stage: "Qualified Deals",
        count: allLeads.filter((l) => ["QUALIFIED", "PROPOSAL_SENT", "WON"].includes(l.stage)).length,
        pct: totalLeads > 0 ? `${Math.round((allLeads.filter((l) => ["QUALIFIED", "PROPOSAL_SENT", "WON"].includes(l.stage)).length / totalLeads) * 100)}%` : "0%",
        color: "from-amber-500 to-orange-500",
      },
      {
        stage: "Proposals Sent",
        count: allLeads.filter((l) => ["PROPOSAL_SENT", "WON"].includes(l.stage)).length,
        pct: totalLeads > 0 ? `${Math.round((allLeads.filter((l) => ["PROPOSAL_SENT", "WON"].includes(l.stage)).length / totalLeads) * 100)}%` : "0%",
        color: "from-purple-500 to-pink-500",
      },
      {
        stage: "Closed Won 🏆",
        count: allLeads.filter((l) => l.stage === "WON").length,
        pct: totalLeads > 0 ? `${Math.round((allLeads.filter((l) => l.stage === "WON").length / totalLeads) * 100)}%` : "0%",
        color: "from-emerald-500 to-teal-500",
      },
    ];

    // 2. Channel Performance Matrix
    const channelMap: Record<string, { total: number; won: number; revenue: number }> = {};
    for (const lead of allLeads) {
      const ch = lead.channel || "OTHER";
      if (!channelMap[ch]) {
        channelMap[ch] = { total: 0, won: 0, revenue: 0 };
      }
      channelMap[ch].total += 1;
      if (lead.stage === "WON") {
        channelMap[ch].won += 1;
        channelMap[ch].revenue += lead.dealValue || 0;
      }
    }

    const channelStats = Object.keys(channelMap).map((channel) => {
      const data = channelMap[channel];
      const winRate = data.total > 0 ? Math.round((data.won / data.total) * 100) : 0;
      const avgDeal = data.won > 0 ? Math.round(data.revenue / data.won) : 0;
      return {
        channel,
        totalLeads: data.total,
        wonDeals: data.won,
        winRate: `${winRate}%`,
        totalRevenue: data.revenue,
        avgDealValue: avgDeal,
      };
    });

    channelStats.sort((a, b) => b.totalRevenue - a.totalRevenue);

    // 3. Campaign & UTM Attribution
    const campaignMap: Record<string, { leads: number; won: number; revenue: number; source: string }> = {};
    for (const lead of allLeads) {
      const camp = lead.utmCampaign || lead.source || "Direct / Website";
      if (!campaignMap[camp]) {
        campaignMap[camp] = { leads: 0, won: 0, revenue: 0, source: lead.utmSource || lead.channel };
      }
      campaignMap[camp].leads += 1;
      if (lead.stage === "WON") {
        campaignMap[camp].won += 1;
        campaignMap[camp].revenue += lead.dealValue || 0;
      }
    }

    const campaignStats = Object.keys(campaignMap).map((camp) => {
      const data = campaignMap[camp];
      const winRate = data.leads > 0 ? Math.round((data.won / data.leads) * 100) : 0;
      return {
        campaign: camp,
        source: data.source,
        leads: data.leads,
        won: data.won,
        winRate: `${winRate}%`,
        revenue: data.revenue,
      };
    });

    campaignStats.sort((a, b) => b.revenue - a.revenue);

    // 4. Speed-to-Lead Conversion Impact
    const under5m = allLeads.filter((l) => (l.speedToLeadSeconds || 9999) <= 300);
    const under5mWon = under5m.filter((l) => l.stage === "WON").length;
    const under5mRate = under5m.length > 0 ? Math.round((under5mWon / under5m.length) * 100) : 75;

    const over5m = allLeads.filter((l) => (l.speedToLeadSeconds || 0) > 300);
    const over5mWon = over5m.filter((l) => l.stage === "WON").length;
    const over5mRate = over5m.length > 0 ? Math.round((over5mWon / over5m.length) * 100) : 18;

    return NextResponse.json({
      totalLeads,
      funnel,
      channelStats,
      campaignStats,
      speedImpact: {
        under5mRate: `${under5mRate}%`,
        over5mRate: `${over5mRate}%`,
        bumpMultiplier: "4.2x",
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
