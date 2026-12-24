import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { escapeCsvCell, getDateRangeStart } from "@/lib/timeslash";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const orgId = session.organizationId || "org_digislash_master";
    const { searchParams } = new URL(req.url);
    const range = searchParams.get("range") || "month";
    const userIdFilter = searchParams.get("userId");

    const where: any = { organizationId: orgId };
    const rangeStart = getDateRangeStart(range);
    if (rangeStart) where.startedAt = { gte: rangeStart };

    if (session.role === "REP") {
      where.userId = session.id;
    } else if (userIdFilter && userIdFilter !== "ALL") {
      where.userId = userIdFilter;
    }

    const entries = await prisma.timeEntry.findMany({
      where,
      include: {
        user: { select: { name: true, email: true, role: true } },
        task: { select: { title: true } },
        lead: { select: { name: true, company: true } },
        _count: { select: { screenshots: true } },
      },
      orderBy: { startedAt: "desc" },
      take: 1000,
    });

    const header = [
      "Date",
      "Team Member",
      "Email",
      "Role",
      "Task",
      "Lead / Client",
      "Note",
      "Source",
      "Started At",
      "Ended At",
      "Hours",
      "Activity %",
      "Screenshots",
      "Billable",
      "Hourly Rate ($)",
      "Earned ($)",
    ];

    const rows = entries.map((e) => {
      const durSec = e.endedAt
        ? e.durationSec
        : Math.max(0, Math.floor((Date.now() - new Date(e.startedAt).getTime()) / 1000));
      const hours = (durSec / 3600).toFixed(2);
      const earned = e.billable ? ((durSec / 3600) * e.hourlyRateUsd).toFixed(2) : "0.00";
      return [
        new Date(e.startedAt).toISOString().slice(0, 10),
        e.user.name,
        e.user.email,
        e.user.role,
        e.task?.title || "",
        e.lead ? `${e.lead.name}${e.lead.company ? ` (${e.lead.company})` : ""}` : "",
        e.note || "",
        e.source,
        new Date(e.startedAt).toISOString(),
        e.endedAt ? new Date(e.endedAt).toISOString() : "RUNNING",
        hours,
        e.activityPct,
        e._count.screenshots,
        e.billable ? "YES" : "NO",
        e.hourlyRateUsd.toFixed(2),
        earned,
      ]
        .map(escapeCsvCell)
        .join(",");
    });

    const csv = [header.join(","), ...rows].join("\n");
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="timeslash-report-${range}-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
