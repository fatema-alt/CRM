import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authenticateAgent } from "@/lib/timeslash";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const auth = await authenticateAgent(req);
    if (!auth) {
      return NextResponse.json({ error: "Invalid or revoked device token" }, { status: 401, headers: CORS_HEADERS });
    }

    const body = await req.json();
    const status = ["active", "idle", "on_break", "offline"].includes(body.status)
      ? body.status
      : "active";
    const appName = (body.appName || "Desktop Agent").toString().slice(0, 120);
    const activityPct = Math.min(100, Math.max(0, Number(body.activityPct ?? (status === "active" ? 85 : 0))));
    const now = new Date();

    await prisma.user.update({
      where: { id: auth.user.id },
      data: {
        lastStatus: status,
        lastApp: appName,
        lastSeenAt: now,
      },
    });

    // Manage desktop TimeEntry session automatically
    const running = await prisma.timeEntry.findFirst({
      where: {
        organizationId: auth.organizationId,
        userId: auth.user.id,
        endedAt: null,
        source: "desktop",
      },
      orderBy: { startedAt: "desc" },
    });

    let activeEntryId = running?.id || null;

    if (status === "active") {
      if (!running) {
        const created = await prisma.timeEntry.create({
          data: {
            organizationId: auth.organizationId,
            userId: auth.user.id,
            note: body.note || `Desktop tracking (${appName})`,
            source: "desktop",
            startedAt: now,
            activityPct,
            billable: true,
            hourlyRateUsd: auth.user.hourlyRateUsd ?? 8.0,
          },
        });
        activeEntryId = created.id;
      } else {
        const sec = Math.max(1, Math.floor((now.getTime() - new Date(running.startedAt).getTime()) / 1000));
        await prisma.timeEntry.update({
          where: { id: running.id },
          data: {
            durationSec: sec,
            activityPct: Math.round((running.activityPct + activityPct) / 2),
          },
        });
      }
    } else if ((status === "offline" || status === "on_break") && running) {
      const sec = Math.max(1, Math.floor((now.getTime() - new Date(running.startedAt).getTime()) / 1000));
      await prisma.timeEntry.update({
        where: { id: running.id },
        data: { endedAt: now, durationSec: sec },
      });
      activeEntryId = null;
    }

    const custom = (auth.organization.customSettings && typeof auth.organization.customSettings === "object"
      ? (auth.organization.customSettings as Record<string, any>)
      : {}) || {};

    return NextResponse.json(
      {
        ok: true,
        activeEntryId,
        user: { name: auth.user.name, status },
        policy: {
          snapIntervalMin: Number(custom.snapIntervalMin) || 10,
          blurDefault: Boolean(custom.blurDefault),
        },
      },
      { status: 200, headers: CORS_HEADERS }
    );
  } catch (err: any) {
    console.error("Agent heartbeat error:", err);
    return NextResponse.json({ error: err.message }, { status: 500, headers: CORS_HEADERS });
  }
}
