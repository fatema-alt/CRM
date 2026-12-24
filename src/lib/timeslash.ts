import crypto from "crypto";
import fs from "fs";
import path from "path";
import { prisma } from "./db";

export const SCREENSHOT_ROOT = process.env.SCREENSHOT_DIR || "/app/data/screenshots";
export const MAX_SCREENSHOT_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
};

export function hashDesktopToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function generateDesktopToken(): { raw: string; hash: string } {
  const raw = `ts_${crypto.randomBytes(24).toString("hex")}`;
  return { raw, hash: hashDesktopToken(raw) };
}

export async function authenticateAgent(req: Request) {
  const authHeader = req.headers.get("authorization") || "";
  const raw = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!raw || !raw.startsWith("ts_")) return null;

  const tokenHash = hashDesktopToken(raw);
  const record = await prisma.desktopToken.findFirst({
    where: { tokenHash, revokedAt: null },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          active: true,
          hourlyRateUsd: true,
          organizationId: true,
        },
      },
      organization: {
        select: {
          id: true,
          name: true,
          slaTargetMinutes: true,
          customSettings: true,
        },
      },
    },
  });

  if (!record || !record.user.active) return null;

  await prisma.desktopToken.update({
    where: { id: record.id },
    data: { lastUsedAt: new Date() },
  });

  return record;
}

export function sanitizeOrgSegment(seg: string): string {
  return seg.replace(/[^a-zA-Z0-9_-]/g, "_");
}

export function saveScreenshotBuffer(
  organizationId: string,
  buffer: Buffer,
  mimeType: string
): { filePath: string; mime: string; sizeBytes: number } {
  const normalizedMime = mimeType.toLowerCase();
  const ext = ALLOWED_MIME[normalizedMime];
  if (!ext) {
    throw new Error("Unsupported image type. Use PNG, JPEG, or WebP.");
  }
  if (buffer.length === 0 || buffer.length > MAX_SCREENSHOT_BYTES) {
    throw new Error("Screenshot must be between 1 byte and 5 MB.");
  }

  const safeOrg = sanitizeOrgSegment(organizationId);
  const orgDir = path.join(SCREENSHOT_ROOT, safeOrg);
  fs.mkdirSync(orgDir, { recursive: true });

  const fileName = `${Date.now()}_${crypto.randomBytes(6).toString("hex")}.${ext}`;
  const fullPath = path.join(orgDir, fileName);
  fs.writeFileSync(fullPath, buffer);

  return {
    filePath: path.join(safeOrg, fileName).replace(/\\/g, "/"),
    mime: normalizedMime === "image/jpg" ? "image/jpeg" : normalizedMime,
    sizeBytes: buffer.length,
  };
}

export function resolveScreenshotAbsolutePath(relPath: string): string | null {
  const normalized = path.normalize(relPath).replace(/^(\.\.(\/|\\|$))+/, "");
  const full = path.resolve(SCREENSHOT_ROOT, normalized);
  const root = path.resolve(SCREENSHOT_ROOT);
  if (!full.startsWith(root + path.sep)) return null;
  return full;
}

export function deleteScreenshotFile(relPath: string): void {
  const full = resolveScreenshotAbsolutePath(relPath);
  if (full && fs.existsSync(full)) {
    try {
      fs.unlinkSync(full);
    } catch {
      // ignore disk cleanup errors
    }
  }
}

export function computeLiveStatus(lastStatus: string, lastSeenAt: Date | null): string {
  if (!lastSeenAt) return "offline";
  const ageMs = Date.now() - new Date(lastSeenAt).getTime();
  // Consider offline if no heartbeat or update in > 5 minutes
  if (ageMs > 5 * 60 * 1000 && lastStatus === "active") {
    return "idle";
  }
  if (ageMs > 15 * 60 * 1000) {
    return "offline";
  }
  return lastStatus || "offline";
}

export function parseDataUrlImage(dataUrl: string): { buffer: Buffer; mimeType: string } | null {
  const match = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,(.+)$/i);
  if (!match) return null;
  const mimeType = match[1].toLowerCase();
  const buffer = Buffer.from(match[2], "base64");
  return { buffer, mimeType };
}

export function getDateRangeStart(range: string | null): Date | null {
  const now = new Date();
  if (range === "today") {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  }
  if (range === "week") {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0);
    return d;
  }
  if (range === "month") {
    return new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  }
  return null;
}

export function escapeCsvCell(val: unknown): string {
  const str = String(val ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
