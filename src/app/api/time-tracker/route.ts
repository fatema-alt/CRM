import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { computeLiveStatus, getDateRangeStart } from "@/lib/timeslash";

function effectiveDurationSec(entry: { startedAt: Date; endedAt: Date | null; durationSec: number }): number {
  if (entry.endedAt) return entry.durationSec;
  return Math.max(0, Math.floor((Date.now() - new Date(entry.startedAt).getTime()) / 1000));
}

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const orgId = session.organizationId || "org_digislash_master";
    const { searchParams } = new URL(req.url);
    const range = searchParams.get("range") || "week"; // today | week | month | all
    const userIdFilter = searchParams.get("userId");
    const mine = searchParams.get("mine") === "true";

    const rangeStart = getDateRangeStart(range);
    const where: any = { organizationId: orgId };
    if (rangeStart) where.startedAt = { gte: rangeStart };

    if (session.role === "REP" && mine) {
      where.userId = session.id;
    } else if (userIdFilter && userIdFilter !== "ALL") {
      where.userId = userIdFilter;
    } else if (mine) {
      where.userId = session.id;
    }

    const todayStart = getDateRangeStart("today")!;

    const [entries, activeEntry, orgUsers, tasks, leads, todayEntries, screenshotCount] = await Promise.all([
      prisma.timeEntry.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true, role: true, hourlyRateUsd: true } },
          task: { select: { id: true, title: true, priority: true, status: true } },
          lead: { select: { id: true, name: true, company: true } },
          _count: { select: { screenshots: true } },
        },
        orderBy: { startedAt: "desc" },
        take: 200,
      }),
      prisma.timeEntry.findFirst({
        where: { organizationId: orgId, userId: session.id, endedAt: null },
        include: {
          task: { select: { id: true, title: true } },
          lead: { select: { id: true, name: true, company: true } },
        },
        orderBy: { startedAt: "desc" },
      }),
      prisma.user.findMany({
        where: { organizationId: orgId, active: true },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          hourlyRateUsd: true,
          lastStatus: true,
          lastApp: true,
          lastSeenAt: true,
          points: true,
        },
        orderBy: { name: "asc" },
      }),
      prisma.task.findMany({
        where: { organizationId: orgId, status: { not: "COMPLETED" } },
        select: { id: true, title: true, priority: true, leadId: true, assignedToId: true },
        orderBy: [{ priority: "asc" }, { createdAt: "desc" }],
        take: 100,
      }),
      prisma.lead.findMany({
        where: { organizationId: orgId },
        select: { id: true, name: true, company: true },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.timeEntry.findMany({
        where: {
          organizationId: orgId,
          startedAt: { gte: todayStart },
          ...(mine ? { userId: session.id } : {}),
        },
        select: { userId: true, startedAt: true, endedAt: true, durationSec: true, billable: true, hourlyRateUsd: true },
      }),
      prisma.screenshot.count({
        where: {
          organizationId: orgId,
          ...(rangeStart ? { capturedAt: { gte: rangeStart } } : {}),
          ...(session.role === "REP" ? { userId: session.id } : {}),
        },
      }),
    ]);

    const normalizedEntries = entries.map((e) => ({
      ...e,
      effectiveDurationSec: effectiveDurationSec(e),
      earnedUsd: e.billable ? Number(((effectiveDurationSec(e) / 3600) * e.hourlyRateUsd).toFixed(2)) : 0,
    }));

    const totalSeconds = normalizedEntries.reduce((s, e) => s + e.effectiveDurationSec, 0);
    const totalBillableUsd = Number(normalizedEntries.reduce((s, e) => s + e.earnedUsd, 0).toFixed(2));
    const avgActivityPct =
      normalizedEntries.length > 0
        ? Math.round(normalizedEntries.reduce((s, e) => s + (e.activityPct || 0), 0) / normalizedEntries.length)
        : 0;
    const todaySeconds = todayEntries.reduce((s, e) => s + effectiveDurationSec(e), 0);

    // Team presence & per-rep summary
    const repMap = new Map<
      string,
      {
        id: string;
        name: string;
        email: string;
        role: string;
        hourlyRateUsd: number;
        liveStatus: string;
        lastApp: string | null;
        lastSeenAt: Date | null;
        totalSec: number;
        todaySec: number;
        billableUsd: number;
        sessions: number;
        activitySum: number;
      }
    >();

    for (const u of orgUsers) {
      repMap.set(u.id, {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        hourlyRateUsd: u.hourlyRateUsd,
        liveStatus: computeLiveStatus(u.lastStatus, u.lastSeenAt),
        lastApp: u.lastApp,
        lastSeenAt: u.lastSeenAt,
        totalSec: 0,
        todaySec: 0,
        billableUsd: 0,
        sessions: 0,
        activitySum: 0,
      });
    }

    for (const e of normalizedEntries) {
      const rep = repMap.get(e.userId);
      if (rep) {
        rep.totalSec += e.effectiveDurationSec;
        rep.billableUsd = Number((rep.billableUsd + e.earnedUsd).toFixed(2));
        rep.sessions += 1;
        rep.activitySum += e.activityPct || 0;
      }
    }

    for (const te of todayEntries) {
      const rep = repMap.get(te.userId);
      if (rep) {
        rep.todaySec += effectiveDurationSec(te);
      }
    }

    const teamReport = Array.from(repMap.values()).map((r) => ({
      ...r,
      avgActivityPct: r.sessions > 0 ? Math.round(r.activitySum / r.sessions) : 0,
    }));

    const onlineCount = teamReport.filter((r) => r.liveStatus === "active").length;

    return NextResponse.json({
      currentUser: { id: session.id, name: session.name, role: session.role },
      activeEntry: activeEntry
        ? { ...activeEntry, effectiveDurationSec: effectiveDurationSec(activeEntry) }
        : null,
      stats: {
        todaySeconds,
        totalSeconds,
        totalBillableUsd,
        avgActivityPct,
        onlineCount,
        totalMembers: teamReport.length,
        screenshotCount,
      },
      teamReport,
      entries: normalizedEntries,
      users: orgUsers,
      tasks,
      leads,
    });
  } catch (err: any) {
    console.error("TimeTracker GET error:", err);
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

    const user = await prisma.user.findUnique({
      where: { id: session.id },
      select: { id: true, hourlyRateUsd: true },
    });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let taskId: string | null = body.taskId || null;
    let leadId: string | null = body.leadId || null;

    if (taskId) {
      const t = await prisma.task.findFirst({
        where: { id: taskId, organizationId: orgId },
        select: { id: true, leadId: true },
      });
      if (!t) taskId = null;
      else if (!leadId && t.leadId) leadId = t.leadId;
    }

    if (leadId) {
      const l = await prisma.lead.findFirst({
        where: { id: leadId, organizationId: orgId },
        select: { id: true },
      });
      if (!l) leadId = null;
    }

    // Manual time entry mode
    if (body.mode === "manual") {
      if (!body.startedAt || !body.endedAt) {
        return NextResponse.json({ error: "Start and end time are required" }, { status: 400 });
      }
      const start = new Date(body.startedAt);
      const end = new Date(body.endedAt);
      const durationSec = Math.floor((end.getTime() - start.getTime()) / 1000);
      if (durationSec <= 0 || durationSec > 24 * 3600) {
        return NextResponse.json({ error: "Duration must be between 1 second and 24 hours" }, { status: 400 });
      }

      const targetUserId =
        session.role !== "REP" && body.userId ? body.userId : session.id;
      const targetUser = await prisma.user.findFirst({
        where: { id: targetUserId, organizationId: orgId },
        select: { id: true, hourlyRateUsd: true },
      });
      if (!targetUser) {
        return NextResponse.json({ error: "Target user not found in organization" }, { status: 404 });
      }

      const entry = await prisma.timeEntry.create({
        data: {
          organizationId: orgId,
          userId: targetUser.id,
          taskId,
          leadId,
          note: body.note?.trim() || null,
          source: "manual",
          startedAt: start,
          endedAt: end,
          durationSec,
          activityPct: Math.min(100, Math.max(0, Number(body.activityPct ?? 100))),
          billable: body.billable !== false,
          hourlyRateUsd: targetUser.hourlyRateUsd ?? 8.0,
        },
        include: { task: true, lead: true, user: { select: { id: true, name: true } } },
      });

      return NextResponse.json({ ok: true, entry }, { status: 201 });
    }

    // Live timer START mode: stop any currently running entries for this user first
    const running = await prisma.timeEntry.findMany({
      where: { organizationId: orgId, userId: session.id, endedAt: null },
    });
    const now = new Date();
    for (const r of running) {
      const sec = Math.max(1, Math.floor((now.getTime() - new Date(r.startedAt).getTime()) / 1000));
      await prisma.timeEntry.update({
        where: { id: r.id },
        data: { endedAt: now, durationSec: sec },
      });
    }

    const entry = await prisma.timeEntry.create({
      data: {
        organizationId: orgId,
        userId: session.id,
        taskId,
        leadId,
        note: body.note?.trim() || null,
        source: "web",
        startedAt: now,
        billable: body.billable !== false,
        hourlyRateUsd: user.hourlyRateUsd ?? 8.0,
      },
      include: {
        task: { select: { id: true, title: true } },
        lead: { select: { id: true, name: true, company: true } },
      },
    });

    await prisma.user.update({
      where: { id: session.id },
      data: {
        lastStatus: "active",
        lastApp: body.appName || "CRM Web Tracker",
        lastSeenAt: now,
      },
    });

    return NextResponse.json({ ok: true, entry }, { status: 201 });
  } catch (err: any) {
    console.error("TimeTracker POST error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const orgId = session.organizationId || "org_digislash_master";
    const body = await req.json();
    const { id, action, note, billable, activityPct } = body;

    if (!id) {
      return NextResponse.json({ error: "Entry id is required" }, { status: 400 });
    }

    const existing = await prisma.timeEntry.findFirst({
      where: { id, organizationId: orgId },
    });
    if (!existing) {
      return NextResponse.json({ error: "Time entry not found" }, { status: 404 });
    }
    if (session.role === "REP" && existing.userId !== session.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updateData: any = {};
    if (note !== undefined) updateData.note = note?.trim() || null;
    if (typeof billable === "boolean") updateData.billable = billable;
    if (activityPct !== undefined) {
      updateData.activityPct = Math.min(100, Math.max(0, Number(activityPct)));
    }

    if (action === "STOP" && !existing.endedAt) {
      const now = new Date();
      updateData.endedAt = now;
      updateData.durationSec = Math.max(
        1,
        Math.floor((now.getTime() - new Date(existing.startedAt).getTime()) / 1000)
      );
      await prisma.user.update({
        where: { id: existing.userId },
        data: { lastStatus: "offline", lastSeenAt: now },
      });
    } else if (action === "PING" && !existing.endedAt) {
      const now = new Date();
      updateData.durationSec = Math.max(
        1,
        Math.floor((now.getTime() - new Date(existing.startedAt).getTime()) / 1000)
      );
      await prisma.user.update({
        where: { id: existing.userId },
        data: { lastStatus: "active", lastApp: body.appName || "CRM Web Tracker", lastSeenAt: now },
      });
    }

    const updated = await prisma.timeEntry.update({
      where: { id },
      data: updateData,
      include: { task: true, lead: true },
    });

    return NextResponse.json({ ok: true, entry: updated });
  } catch (err: any) {
    console.error("TimeTracker PATCH error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const orgId = session.organizationId || "org_digislash_master";
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Entry id is required" }, { status: 400 });
    }

    const existing = await prisma.timeEntry.findFirst({
      where: { id, organizationId: orgId },
    });
    if (!existing) {
      return NextResponse.json({ error: "Time entry not found" }, { status: 404 });
    }
    if (session.role === "REP" && existing.userId !== session.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.timeEntry.delete({ where: { id } });
    return NextResponse.json({ ok: true, id });
  } catch (err: any) {
    console.error("TimeTracker DELETE error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
