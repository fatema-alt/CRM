import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { generateDesktopToken } from "@/lib/timeslash";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const orgId = session.organizationId || "org_digislash_master";

    const where: any = { organizationId: orgId, revokedAt: null };
    if (session.role === "REP") {
      where.userId = session.id;
    }

    const tokens = await prisma.desktopToken.findMany({
      where,
      select: {
        id: true,
        label: true,
        userId: true,
        lastUsedAt: true,
        createdAt: true,
        user: { select: { id: true, name: true, email: true, role: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ tokens });
  } catch (err: any) {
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
    const label = (body.label || "Desktop Device").trim().slice(0, 60);

    let targetUserId = session.id;
    if (session.role !== "REP" && body.userId) {
      const targetUser = await prisma.user.findFirst({
        where: { id: body.userId, organizationId: orgId, active: true },
        select: { id: true },
      });
      if (!targetUser) {
        return NextResponse.json({ error: "Team member not found" }, { status: 404 });
      }
      targetUserId = targetUser.id;
    }

    const { raw, hash } = generateDesktopToken();
    const token = await prisma.desktopToken.create({
      data: {
        organizationId: orgId,
        userId: targetUserId,
        label,
        tokenHash: hash,
      },
      select: {
        id: true,
        label: true,
        createdAt: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });

    // Return raw token ONLY once on creation (only SHA-256 hash stored in DB)
    return NextResponse.json({ ok: true, token, rawToken: raw }, { status: 201 });
  } catch (err: any) {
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
      return NextResponse.json({ error: "Token id is required" }, { status: 400 });
    }

    const existing = await prisma.desktopToken.findFirst({
      where: { id, organizationId: orgId },
    });
    if (!existing) {
      return NextResponse.json({ error: "Token not found" }, { status: 404 });
    }
    if (session.role === "REP" && existing.userId !== session.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.desktopToken.update({
      where: { id },
      data: { revokedAt: new Date() },
    });

    return NextResponse.json({ ok: true, id });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
