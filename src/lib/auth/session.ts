import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { UserProfile, UserRole } from "@/types/domain";
import {
  isSupabaseServerConfigured,
  createSupabaseServerClient,
  getSupabaseAdminClient,
} from "@/lib/db/supabase-server";

export const SESSION_COOKIE_NAME = "elr_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSessionSecret(): string {
  const secret = process.env.APP_SESSION_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  return "edgelab-luxury-real-estate-local-demo-session-key-2026";
}

export function hashPassword(plainPassword: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(plainPassword, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(plainPassword: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, salt, originalHex] = parts;
  const candidateBuf = crypto.scryptSync(plainPassword, salt, 64);
  const originalBuf = Buffer.from(originalHex, "hex");
  if (candidateBuf.length !== originalBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(candidateBuf, originalBuf);
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function generateSecureToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

interface SignedPayload {
  uid: string;
  exp: number;
}

export function signSessionCookieValue(userId: string): string {
  const payload: SignedPayload = {
    uid: userId,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionCookieValue(rawCookie: string | undefined): string | null {
  if (!rawCookie || !rawCookie.includes(".")) return null;
  const [encoded, providedSig] = rawCookie.split(".");
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SignedPayload;
    if (!parsed.uid || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed.uid;
  } catch {
    return null;
  }
}

export async function setLocalSessionCookie(userId: string) {
  const value = signSessionCookieValue(userId);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, value, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearLocalSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * Resolves the authenticated session user from either Supabase Auth (when configured)
 * or our signed HTTP-only local session cookie backed by SQLite profiles + roles.
 */
export async function getAuthenticatedProfile(
  loadLocalProfileById: (id: string) => UserProfile | null
): Promise<UserProfile | null> {
  if (isSupabaseServerConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return null;

      const adminClient = getSupabaseAdminClient();
      const [{ data: profile }, { data: roles }] = await Promise.all([
        adminClient.from("profiles").select("*").eq("id", user.id).single(),
        adminClient.from("user_roles").select("role").eq("user_id", user.id),
      ]);
      if (!profile) return null;

      return {
        id: profile.id,
        fullName: profile.full_name,
        email: profile.email,
        phone: profile.phone,
        city: profile.city,
        address: profile.address,
        panMasked: profile.pan_masked,
        emailVerified: Boolean(profile.email_verified),
        roles: ((roles ?? []).map((r) => r.role) as UserRole[]) || ["customer"],
        createdAt: profile.created_at,
      };
    } catch {
      return null;
    }
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const userId = verifySessionCookieValue(token);
  if (!userId) return null;

  return loadLocalProfileById(userId);
}

export function hasAdminRole(user: UserProfile | null): boolean {
  if (!user) return false;
  return user.roles.includes("admin") || user.roles.includes("sales_manager");
}
