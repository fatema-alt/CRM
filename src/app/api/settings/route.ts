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

    const [org, users, apiKey, adminUser] = await Promise.all([
      prisma.organization.findUnique({ where: { id: orgId } }),
      prisma.user.findMany({
        where: { organizationId: orgId },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          active: true,
          points: true,
          dealsWonCount: true,
          createdAt: true,
        },
      }),
      prisma.apiKey.findFirst({
        where: { active: true, organizationId: orgId },
      }),
      prisma.user.findFirst({
        where: { organizationId: orgId, role: "ADMIN" },
        orderBy: { createdAt: "asc" },
        select: { email: true },
      }),
    ]);

    const custom = (org?.customSettings && typeof org.customSettings === "object"
      ? (org.customSettings as Record<string, any>)
      : {}) || {};

    const settingsMap: Record<string, string> = {
      agency_name: org?.name || "DigiSlash Agency",
      admin_email: custom.admin_email || adminUser?.email || session.email,
      agency_website: org?.website || "https://digislashagency.com",
      currency: org?.currency || "USD",
      timezone: org?.timezone || "Asia/Dhaka (GMT+6)",
      sla_target_minutes: String(org?.slaTargetMinutes ?? 5),
      sla_bonus_points: String(org?.slaBonusPoints ?? 25),
      won_bonus_points: String(org?.wonBonusPoints ?? 100),
      bonus_multiplier: String(org?.bonusMultiplier ?? 5),
      tier1_rate: String(org?.tier1Rate ?? 12),
      tier2_rate: String(org?.tier2Rate ?? 10),
      tier3_rate: String(org?.tier3Rate ?? 8),
    };

    return NextResponse.json({
      settings: settingsMap,
      users,
      apiKey: apiKey?.key || "",
    });
  } catch (error: any) {
    console.error("Settings GET error:", error);
    return NextResponse.json({ error: "Failed to load settings" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Super Admin access required" }, { status: 403 });
    }
    const orgId = session.organizationId || "org_digislash_master";

    const body = await req.json();
    const existingOrg = await prisma.organization.findUnique({ where: { id: orgId } });
    const existingCustom = (existingOrg?.customSettings && typeof existingOrg.customSettings === "object"
      ? (existingOrg.customSettings as Record<string, any>)
      : {}) || {};

    const toNum = (val: any, fallback: number) => {
      const n = Number(val);
      return Number.isFinite(n) && n >= 0 ? n : fallback;
    };

    await prisma.organization.update({
      where: { id: orgId },
      data: {
        name: typeof body.agency_name === "string" && body.agency_name.trim() ? body.agency_name.trim() : existingOrg?.name,
        website: typeof body.agency_website === "string" ? body.agency_website.trim() : existingOrg?.website,
        currency: typeof body.currency === "string" ? body.currency.trim() : existingOrg?.currency,
        timezone: typeof body.timezone === "string" ? body.timezone.trim() : existingOrg?.timezone,
        slaTargetMinutes: Math.max(1, Math.round(toNum(body.sla_target_minutes, existingOrg?.slaTargetMinutes ?? 5))),
        slaBonusPoints: Math.round(toNum(body.sla_bonus_points, existingOrg?.slaBonusPoints ?? 25)),
        wonBonusPoints: Math.round(toNum(body.won_bonus_points, existingOrg?.wonBonusPoints ?? 100)),
        bonusMultiplier: toNum(body.bonus_multiplier, existingOrg?.bonusMultiplier ?? 5),
        tier1Rate: toNum(body.tier1_rate, existingOrg?.tier1Rate ?? 12),
        tier2Rate: toNum(body.tier2_rate, existingOrg?.tier2Rate ?? 10),
        tier3Rate: toNum(body.tier3_rate, existingOrg?.tier3Rate ?? 8),
        customSettings: {
          ...existingCustom,
          ...(typeof body.admin_email === "string" ? { admin_email: body.admin_email.trim() } : {}),
        },
      },
    });

    return NextResponse.json({ ok: true, message: "Settings saved and synced to SLA & Commission engines" });
  } catch (error: any) {
    console.error("Settings POST error:", error);
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
