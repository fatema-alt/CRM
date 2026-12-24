import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Default to master organization if not set
    const orgId = session.organizationId || "org_digislash_master";

    let org = await prisma.organization.findUnique({
      where: { id: orgId },
      include: {
        _count: {
          select: {
            users: true,
            leads: true,
          },
        },
      },
    });

    if (!org) {
      // Fallback
      org = await prisma.organization.findFirst({
        include: {
          _count: {
            select: {
              users: true,
              leads: true,
            },
          },
        },
      });
    }

    const plan = org?.plan || "TRIAL";
    const trialEndsAt = org?.trialEndsAt;
    let daysRemaining = 14;

    if (trialEndsAt) {
      const diffMs = new Date(trialEndsAt).getTime() - Date.now();
      daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    }

    const limits = {
      TRIAL: { seats: 3, leads: 500, label: "14-Day Free Trial" },
      STARTER: { seats: 3, leads: 1000, label: "Starter Growth ($29/mo)" },
      PRO: { seats: 10, leads: 99999, label: "Growth Pro ($79/mo)" },
      DFY_LIFETIME: { seats: 99999, leads: 99999, label: "DFY Turnkey Lifetime ($499)" },
    };

    const currentLimit = limits[plan as keyof typeof limits] || limits.TRIAL;

    return NextResponse.json({
      organization: {
        id: org?.id,
        name: org?.name || "DigiSlash Agency",
        slug: org?.slug,
        plan,
        planLabel: currentLimit.label,
        billingStatus: org?.billingStatus || "ACTIVE",
        trialEndsAt: org?.trialEndsAt,
        daysRemaining,
        seatsUsed: org?._count.users || 1,
        seatsLimit: currentLimit.seats,
        leadsUsed: org?._count.leads || 0,
        leadsLimit: currentLimit.leads,
      },
      paymentMethods: {
        stripeEnabled: true,
        bkashNumber: "017XXXXXXXX",
        bankDetails: "DigiSlash Agency • City Bank • AC: 1122334455",
      },
    });
  } catch (error: any) {
    console.error("Billing GET error:", error);
    return NextResponse.json({ error: "Failed to load billing details" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orgId = session.organizationId || "org_digislash_master";
    const { action, plan, transactionId, method } = await req.json();

    if (action === "UPGRADE_PLAN") {
      await prisma.organization.update({
        where: { id: orgId },
        data: {
          plan,
          billingStatus: "ACTIVE",
          customSettings: {
            lastPaymentMethod: method || "MANUAL",
            lastTransactionId: transactionId || null,
            upgradedAt: new Date().toISOString(),
          },
        },
      });

      return NextResponse.json({ ok: true, message: `Successfully upgraded to ${plan}!` });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    console.error("Billing POST error:", error);
    return NextResponse.json({ error: "Failed to process billing request" }, { status: 500 });
  }
}
