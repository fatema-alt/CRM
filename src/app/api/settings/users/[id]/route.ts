import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession, hashPassword } from "@/lib/auth";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Super Admin access required" }, { status: 403 });
    }
    const orgId = session.organizationId || "org_digislash_master";

    const { id } = params;
    const existing = await prisma.user.findFirst({
      where: { id, organizationId: orgId },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "User not found in this organization" }, { status: 404 });
    }

    const body = await req.json();

    const dataToUpdate: any = {};
    if (typeof body.active === "boolean") dataToUpdate.active = body.active;
    if (body.role) dataToUpdate.role = body.role;
    if (body.hourlyRateUsd !== undefined) {
      const r = Number(body.hourlyRateUsd);
      if (Number.isFinite(r) && r >= 0) dataToUpdate.hourlyRateUsd = r;
    }
    if (body.password) {
      const { hash, salt } = hashPassword(body.password);
      dataToUpdate.passwordHash = hash;
      dataToUpdate.passwordSalt = salt;
    }

    const updated = await prisma.user.update({
      where: { id },
      data: dataToUpdate,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        active: true,
      },
    });

    return NextResponse.json({ ok: true, user: updated });
  } catch (error: any) {
    console.error("Update user error:", error);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}
