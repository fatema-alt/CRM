import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ user: null });
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: session.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        points: true,
        dealsWonCount: true,
        organizationId: true,
        organization: {
          select: {
            id: true,
            name: true,
            slug: true,
            plan: true,
            billingStatus: true,
            trialEndsAt: true,
            logo: true,
            primaryColor: true,
          },
        },
      },
    });

    return NextResponse.json({ user: dbUser || session });
  } catch (error) {
    return NextResponse.json({ user: null });
  }
}
