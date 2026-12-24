import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import {
  deleteScreenshotFile,
  getDateRangeStart,
  parseDataUrlImage,
  saveScreenshotBuffer,
} from "@/lib/timeslash";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const orgId = session.organizationId || "org_digislash_master";
    const { searchParams } = new URL(req.url);
    const range = searchParams.get("range") || "week";
    const userIdFilter = searchParams.get("userId");

    const where: any = { organizationId: orgId };
    const rangeStart = getDateRangeStart(range);
    if (rangeStart) where.capturedAt = { gte: rangeStart };

    if (session.role === "REP") {
      where.userId = session.id;
    } else if (userIdFilter && userIdFilter !== "ALL") {
      where.userId = userIdFilter;
    }

    const screenshots = await prisma.screenshot.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, role: true } },
        timeEntry: {
          select: {
            id: true,
            note: true,
            task: { select: { id: true, title: true } },
          },
        },
      },
      orderBy: { capturedAt: "desc" },
      take: 120,
    });

    return NextResponse.json({
      screenshots: screenshots.map((s) => ({
        id: s.id,
        imageUrl: `/api/time-tracker/screenshots/${s.id}/image`,
        userId: s.userId,
        user: s.user,
        timeEntry: s.timeEntry,
        appName: s.appName,
        activityPct: s.activityPct,
        blurred: s.blurred,
        source: s.source,
        sizeBytes: s.sizeBytes,
        capturedAt: s.capturedAt,
      })),
    });
  } catch (err: any) {
    console.error("Screenshots GET error:", err);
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
    const contentType = req.headers.get("content-type") || "";

    let saved: { filePath: string; mime: string; sizeBytes: number };
    let timeEntryId: string | null = null;
    let appName = "Web Capture";
    let activityPct = 100;
    let source = "web";
    let blurred = false;

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("file");
      if (!file || !(file instanceof File)) {
        return NextResponse.json({ error: "Image file is required" }, { status: 400 });
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      saved = saveScreenshotBuffer(orgId, buffer, file.type || "image/png");
      timeEntryId = (form.get("timeEntryId") as string) || null;
      appName = (form.get("appName") as string) || "Uploaded Screenshot";
      activityPct = Math.min(100, Math.max(0, Number(form.get("activityPct") || 90)));
      source = (form.get("source") as string) || "upload";
      blurred = form.get("blurred") === "true";
    } else {
      const body = await req.json();
      if (!body.imageDataUrl) {
        return NextResponse.json({ error: "imageDataUrl is required" }, { status: 400 });
      }
      const parsed = parseDataUrlImage(body.imageDataUrl);
      if (!parsed) {
        return NextResponse.json({ error: "Invalid image data URL" }, { status: 400 });
      }
      saved = saveScreenshotBuffer(orgId, parsed.buffer, parsed.mimeType);
      timeEntryId = body.timeEntryId || null;
      appName = body.appName || "Web Screen Capture";
      activityPct = Math.min(100, Math.max(0, Number(body.activityPct ?? 95)));
      source = body.source || "web";
      blurred = Boolean(body.blurred);
    }

    if (timeEntryId) {
      const te = await prisma.timeEntry.findFirst({
        where: { id: timeEntryId, organizationId: orgId },
        select: { id: true },
      });
      if (!te) timeEntryId = null;
    }

    const screenshot = await prisma.screenshot.create({
      data: {
        organizationId: orgId,
        userId: session.id,
        timeEntryId,
        filePath: saved.filePath,
        mimeType: saved.mime,
        sizeBytes: saved.sizeBytes,
        appName,
        activityPct,
        blurred,
        source,
      },
      include: {
        user: { select: { id: true, name: true, role: true } },
      },
    });

    return NextResponse.json(
      {
        ok: true,
        screenshot: {
          ...screenshot,
          imageUrl: `/api/time-tracker/screenshots/${screenshot.id}/image`,
        },
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("Screenshots POST error:", err);
    return NextResponse.json({ error: err.message }, { status: 400 });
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
      return NextResponse.json({ error: "Screenshot id is required" }, { status: 400 });
    }

    const existing = await prisma.screenshot.findFirst({
      where: { id, organizationId: orgId },
    });
    if (!existing) {
      return NextResponse.json({ error: "Screenshot not found" }, { status: 404 });
    }
    if (session.role === "REP" && existing.userId !== session.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    deleteScreenshotFile(existing.filePath);
    await prisma.screenshot.delete({ where: { id } });

    return NextResponse.json({ ok: true, id });
  } catch (err: any) {
    console.error("Screenshots DELETE error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
