import crypto from "crypto";
import { cookies } from "next/headers";
import { prisma } from "./db";

const COOKIE_NAME = "crm_session";
const SESSION_SECRET = process.env.SESSION_SECRET || "digislash_crm_secure_secret_vault_2026_x99";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "MANAGER" | "REP";
  organizationId?: string | null;
  orgName?: string | null;
  orgSlug?: string | null;
  orgPlan?: string | null;
}

/**
 * Scrypt-based secure password hashing (built into Node.js, zero dependencies)
 */
export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const chosenSalt = salt || crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, chosenSalt, 64).toString("hex");
  return { hash, salt: chosenSalt };
}

/**
 * Verify password against salt and hash
 */
export function verifyPassword(password: string, salt: string, hash: string): boolean {
  try {
    const testHash = crypto.scryptSync(password, salt, 64).toString("hex");
    return crypto.timingSafeEqual(Buffer.from(testHash, "hex"), Buffer.from(hash, "hex"));
  } catch (err) {
    return false;
  }
}

/**
 * Sign session payload with HMAC-SHA256
 */
export function signSession(payload: SessionUser & { exp: number }): string {
  const dataStr = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto.createHmac("sha256", SESSION_SECRET).update(dataStr).digest("base64url");
  return `${dataStr}.${signature}`;
}

/**
 * Verify and decode session token
 */
export function verifySession(token: string): (SessionUser & { exp: number }) | null {
  try {
    const [dataStr, signature] = token.split(".");
    if (!dataStr || !signature) return null;

    const expectedSig = crypto.createHmac("sha256", SESSION_SECRET).update(dataStr).digest("base64url");
    if (signature !== expectedSig) return null;

    const payload = JSON.parse(Buffer.from(dataStr, "base64url").toString("utf-8"));
    if (payload.exp && Date.now() > payload.exp) {
      return null; // Expired
    }

    return payload;
  } catch {
    return null;
  }
}

/**
 * Get current session from Next.js server context
 */
export async function getSession(): Promise<SessionUser | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = verifySession(token);
    if (!payload) return null;

    return {
      id: payload.id,
      name: payload.name,
      email: payload.email,
      role: payload.role,
      organizationId: payload.organizationId || null,
      orgName: payload.orgName || null,
      orgSlug: payload.orgSlug || null,
      orgPlan: payload.orgPlan || null,
    };
  } catch {
    return null;
  }
}

export { COOKIE_NAME };
