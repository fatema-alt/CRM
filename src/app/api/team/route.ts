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

    const users = await prisma.user.findMany({
      where: { active: true, organizationId: orgId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        active: true,
        points: true,
        dealsWonCount: true,
        totalRevenueWon: true,
        avgResponseMin: true,
        createdAt: true,
        _count: {
          select: {
            leads: true,
            tasks: true,
            activities: true,
          },
        },
      },
      orderBy: { points: "desc" },
    });

    return NextResponse.json(users);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
