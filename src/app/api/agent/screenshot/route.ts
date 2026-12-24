import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  authenticateAgent,
  parseDataUrlImage,
  saveScreenshotBuffer,
} from "@/lib/timeslash";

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

    const contentType = req.headers.get("content-type") || "";
    let saved: { filePath: string; mime: string; sizeBytes: number };
    let appName = "Desktop Agent";
    let activityPct = 85;
    let blurred = false;
    let timeEntryId: string | null = null;

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("file");
      if (!file || !(file instanceof File)) {
        return NextResponse.json({ error: "file is required" }, { status: 400, headers: CORS_HEADERS });
      }
      saved = saveScreenshotBuffer(auth.organizationId, Buffer.from(await file.arrayBuffer()), file.type || "image/png");
      appName = (form.get("appName") as string) || appName;
      activityPct = Math.min(100, Math.max(0, Number(form.get("activityPct") || activityPct)));
      blurred = form.get("blurred") === "true";
      timeEntryId = (form.get("timeEntryId") as string) || null;
    } else {
      const body = await req.json();
      if (!body.imageDataUrl) {
        return NextResponse.json({ error: "imageDataUrl is required" }, { status: 400, headers: CORS_HEADERS });
      }
      const parsed = parseDataUrlImage(body.imageDataUrl);
      if (!parsed) {
        return NextResponse.json({ error: "Invalid image data URL" }, { status: 400, headers: CORS_HEADERS });
      }
      saved = saveScreenshotBuffer(auth.organizationId, parsed.buffer, parsed.mimeType);
      appName = body.appName || appName;
      activityPct = Math.min(100, Math.max(0, Number(body.activityPct ?? activityPct)));
      blurred = Boolean(body.blurred);
      timeEntryId = body.timeEntryId || null;
    }

    if (!timeEntryId) {
      const active = await prisma.timeEntry.findFirst({
        where: { organizationId: auth.organizationId, userId: auth.user.id, endedAt: null },
        orderBy: { startedAt: "desc" },
        select: { id: true },
      });
      timeEntryId = active?.id || null;
    }

    const screenshot = await prisma.screenshot.create({
      data: {
        organizationId: auth.organizationId,
        userId: auth.user.id,
        timeEntryId,
        filePath: saved.filePath,
        mimeType: saved.mime,
        sizeBytes: saved.sizeBytes,
        appName,
        activityPct,
        blurred,
        source: "desktop",
      },
      select: { id: true, capturedAt: true, sizeBytes: true },
    });

    return NextResponse.json({ ok: true, screenshot }, { status: 201, headers: CORS_HEADERS });
  } catch (err: any) {
    console.error("Agent screenshot error:", err);
    return NextResponse.json({ error: err.message }, { status: 400, headers: CORS_HEADERS });
  }
}
