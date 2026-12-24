import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { resolveScreenshotAbsolutePath } from "@/lib/timeslash";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const orgId = session.organizationId || "org_digislash_master";

    const shot = await prisma.screenshot.findFirst({
      where: { id: params.id, organizationId: orgId },
    });
    if (!shot) {
      return NextResponse.json({ error: "Screenshot not found" }, { status: 404 });
    }
    if (session.role === "REP" && shot.userId !== session.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const fullPath = resolveScreenshotAbsolutePath(shot.filePath);
    if (!fullPath || !fs.existsSync(fullPath)) {
      return NextResponse.json({ error: "Image file missing on server" }, { status: 404 });
    }

    const data = fs.readFileSync(fullPath);
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": shot.mimeType || "image/png",
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
