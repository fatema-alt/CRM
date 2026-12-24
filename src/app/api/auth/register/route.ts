import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import { prisma } from "@/lib/db";
import { hashPassword, signSession, COOKIE_NAME } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { name, companyName, email, password, plan } = await req.json();

    if (!name || !companyName || !email || !password) {
      return NextResponse.json(
        { error: "Name, Company Name, Email, and Password are all required." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanCompany = companyName.trim();

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please log in." },
        { status: 400 }
      );
    }

    // Generate unique slug
    let baseSlug = cleanCompany
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!baseSlug) baseSlug = "agency";

    let slug = baseSlug;
    let counter = 1;
    while (await prisma.organization.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`;
    }

    // 14-day free trial end date
    const trialEndsAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    // Hash password
    const { hash, salt } = hashPassword(password);

    // Create Organization + Admin User in transaction
    const selectedPlan = plan === "PRO" ? "PRO" : "STARTER";

    const result = await prisma.$transaction(async (tx) => {
      const org = await tx.organization.create({
        data: {
          name: cleanCompany,
          slug,
          plan: selectedPlan,
          billingStatus: "ACTIVE",
          trialEndsAt,
          currency: "USD",
          timezone: "Asia/Dhaka (GMT+6)",
          slaTargetMinutes: 5,
          slaBonusPoints: 25,
          wonBonusPoints: 100,
          bonusMultiplier: 5.0,
          tier1Rate: 12.0,
          tier2Rate: 10.0,
          tier3Rate: 8.0,
        },
      });

      const user = await tx.user.create({
        data: {
          name: name.trim(),
          email: cleanEmail,
          passwordHash: hash,
          passwordSalt: salt,
          role: "ADMIN",
          organizationId: org.id,
          active: true,
          points: 100, // Starter welcome points
        },
      });

      // Create unique ingestion API key
      const keyString = `live_${slug}_${crypto.randomBytes(8).toString("hex")}`;
      await tx.apiKey.create({
        data: {
          name: `${cleanCompany} Primary Ingest Key`,
          key: keyString,
          organizationId: org.id,
          active: true,
        },
      });

      // Create sample welcome lead for onboarding
      await tx.lead.create({
        data: {
          name: "Acme Corp (Sample Lead)",
          company: "Acme Corp",
          email: "alex@acme-sample.com",
          phone: "+1 555 019 2831",
          channel: "WEBSITE",
          source: "Conversion Engine Demo",
          stage: "NEW_LEAD",
          dealValue: 5000,
          score: 85,
          notes: "Welcome to your new CRM! This is a sample lead to test your pipeline.",
          assignedToId: user.id,
          organizationId: org.id,
          stageChecklist: {
            budgetConfirmed: true,
            decisionMakerIdentified: false,
          },
        },
      });

      return { org, user };
    });

    // Create session
    const exp = Date.now() + 7 * 24 * 60 * 60 * 1000;
    const token = signSession({
      id: result.user.id,
      name: result.user.name,
      email: result.user.email,
      role: result.user.role,
      organizationId: result.org.id,
      orgName: result.org.name,
      orgSlug: result.org.slug,
      orgPlan: result.org.plan,
      exp,
    });

    const cookieStore = cookies();
    cookieStore.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return NextResponse.json({
      ok: true,
      user: {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        role: result.user.role,
        organizationId: result.org.id,
        orgName: result.org.name,
        orgPlan: result.org.plan,
      },
    });
  } catch (error: any) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred during registration. Please try again." },
      { status: 500 }
    );
  }
}
