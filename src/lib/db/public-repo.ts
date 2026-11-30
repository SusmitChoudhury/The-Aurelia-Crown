import crypto from "node:crypto";
import {
  DEFAULT_PROJECT_ID,
  getSqliteDb,
  releaseExpiredLocks,
} from "@/lib/db/sqlite-engine";
import {
  isSupabaseServerConfigured,
  getSupabaseAdminClient,
} from "@/lib/db/supabase-server";
import {
  mapAmenityRow,
  mapApartmentTypeRow,
  mapGalleryRow,
  mapModelRow,
  mapProfileRow,
  mapProjectRow,
  mapRoomRow,
  mapUnitRow,
} from "@/lib/db/mappers";
import type {
  AmenityItem,
  ApartmentType,
  ApartmentUnit,
  GalleryImage,
  ProjectConfig,
  UserProfile,
  UserRole,
} from "@/types/domain";
import {
  generateSecureToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from "@/lib/auth/session";
import { dispatchTransactionalEmail } from "@/lib/email/mailer";

export async function getProjectConfig(): Promise<ProjectConfig> {
  if (isSupabaseServerConfigured()) {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("is_published", true)
      .limit(1)
      .single();
    if (error || !data) {
      throw new Error(error?.message || "Project configuration not found.");
    }
    return mapProjectRow(data);
  }

  releaseExpiredLocks();
  const db = getSqliteDb();
  const row = db
    .prepare("SELECT * FROM projects WHERE id = ? OR is_published = 1 LIMIT 1")
    .get(DEFAULT_PROJECT_ID);
  if (!row) throw new Error("Project config missing.");
  return mapProjectRow(row);
}

export async function getApartmentTypesCatalog(options?: {
  includeInactive?: boolean;
}): Promise<ApartmentType[]> {
  const includeInactive = options?.includeInactive ?? false;

  if (isSupabaseServerConfigured()) {
    const supabase = getSupabaseAdminClient();
    const q = supabase
      .from("apartment_types")
      .select("*")
      .order("sort_order", { ascending: true });
    if (!includeInactive) q.eq("is_active", true);
    const { data: types } = await q;
    const { data: rooms } = await supabase
      .from("rooms")
      .select("*")
      .order("sort_order", { ascending: true });
    const { data: models } = await supabase
      .from("apartment_models")
      .select("*")
      .eq("is_active", true);

    return (types ?? []).map((t) => {
      const tRooms = (rooms ?? [])
        .filter((r) => r.apartment_type_id === t.id)
        .map(mapRoomRow);
      const tModelRow = (models ?? []).find((m) => m.apartment_type_id === t.id);
      return mapApartmentTypeRow(t, tRooms, tModelRow ? mapModelRow(tModelRow) : null);
    });
  }

  const db = getSqliteDb();
  const typeRows = db
    .prepare(
      includeInactive
        ? "SELECT * FROM apartment_types ORDER BY sort_order ASC"
        : "SELECT * FROM apartment_types WHERE is_active = 1 ORDER BY sort_order ASC"
    )
    .all();
  const roomRows = db
    .prepare("SELECT * FROM rooms ORDER BY sort_order ASC")
    .all();
  const modelRows = db
    .prepare("SELECT * FROM apartment_models WHERE is_active = 1")
    .all();

  return typeRows.map((t) => {
    const tRooms = roomRows
      .filter((r) => r.apartment_type_id === t.id)
      .map(mapRoomRow);
    const modelRow = modelRows.find((m) => m.apartment_type_id === t.id);
    return mapApartmentTypeRow(t, tRooms, modelRow ? mapModelRow(modelRow) : null);
  });
}

export async function getApartmentUnits(options?: {
  apartmentTypeId?: string;
  includeArchived?: boolean;
}): Promise<ApartmentUnit[]> {
  if (isSupabaseServerConfigured()) {
    const supabase = getSupabaseAdminClient();
    const q = supabase
      .from("apartment_units")
      .select("*")
      .order("unit_code", { ascending: true });
    if (options?.apartmentTypeId) {
      q.eq("apartment_type_id", options.apartmentTypeId);
    }
    if (!options?.includeArchived) {
      q.neq("status", "archived");
    }
    const { data } = await q;
    return (data ?? []).map(mapUnitRow);
  }

  releaseExpiredLocks();
  const db = getSqliteDb();
  const clauses: string[] = [];
  const params: unknown[] = [];

  if (options?.apartmentTypeId) {
    clauses.push("apartment_type_id = ?");
    params.push(options.apartmentTypeId);
  }
  if (!options?.includeArchived) {
    clauses.push("status <> 'archived'");
  }
  const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db
    .prepare(`SELECT * FROM apartment_units ${where} ORDER BY unit_code ASC`)
    .all(...params);
  return rows.map(mapUnitRow);
}

export async function getAmenitiesList(): Promise<AmenityItem[]> {
  if (isSupabaseServerConfigured()) {
    const supabase = getSupabaseAdminClient();
    const { data } = await supabase
      .from("amenities")
      .select("*")
      .order("sort_order", { ascending: true });
    return (data ?? []).map(mapAmenityRow);
  }

  const db = getSqliteDb();
  return db
    .prepare("SELECT * FROM amenities ORDER BY sort_order ASC")
    .all()
    .map(mapAmenityRow);
}

export async function getGalleryImagesList(): Promise<GalleryImage[]> {
  if (isSupabaseServerConfigured()) {
    const supabase = getSupabaseAdminClient();
    const { data } = await supabase
      .from("apartment_images")
      .select("*")
      .order("sort_order", { ascending: true });
    return (data ?? []).map(mapGalleryRow);
  }

  const db = getSqliteDb();
  return db
    .prepare("SELECT * FROM apartment_images ORDER BY sort_order ASC")
    .all()
    .map(mapGalleryRow);
}

export function getLocalProfileByIdSync(userId: string): UserProfile | null {
  const db = getSqliteDb();
  const profileRow = db
    .prepare("SELECT * FROM profiles WHERE id = ?")
    .get(userId);
  if (!profileRow) return null;

  const roleRows = db
    .prepare("SELECT role FROM user_roles WHERE user_id = ?")
    .all(userId);
  const roles = roleRows.map((r) => String(r.role) as UserRole);
  return mapProfileRow(profileRow, roles.length ? roles : ["customer"]);
}

export async function registerCustomerAccount(input: {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  city?: string;
  siteUrl: string;
}): Promise<{
  profile: UserProfile;
  verificationPreviewUrl?: string;
  error?: string;
}> {
  const email = input.email.trim().toLowerCase();

  if (isSupabaseServerConfigured()) {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password: input.password,
      email_confirm: false,
      user_metadata: {
        full_name: input.fullName.trim(),
        phone: input.phone?.trim() || null,
      },
    });
    if (error || !data.user) {
      return {
        profile: null as never,
        error: error?.message || "Unable to register user.",
      };
    }

    const { data: linkData } = await supabase.auth.admin.generateLink({
      type: "signup",
      email,
      password: input.password,
    });
    const verifyUrl =
      linkData?.properties?.action_link || `${input.siteUrl}/auth/login`;

    await dispatchTransactionalEmail({
      to: email,
      eyebrow: "Private Portal",
      heading: "Verify Your Residence Account",
      subject: "Verify your luxury residence portal account",
      bodyHtml: `<p>Dear ${input.fullName},</p><p>Welcome. Please confirm your email address to activate pre-booking and 3D saving features.</p>`,
      ctaLabel: "Verify Email Address",
      ctaUrl: verifyUrl,
    });

    const { data: p } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", data.user.id)
      .single();

    return {
      profile: mapProfileRow(p!, ["customer"]),
      verificationPreviewUrl: verifyUrl,
    };
  }

  const db = getSqliteDb();
  const existing = db
    .prepare("SELECT id FROM profiles WHERE lower(email) = ?")
    .get(email);
  if (existing) {
    throw new Error("An account with this email already exists.");
  }

  const userId = crypto.randomUUID();
  const passwordHash = hashPassword(input.password);
  const rawToken = generateSecureToken();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString();

  db.prepare(
    `INSERT INTO profiles (id, full_name, email, phone, city, email_verified)
     VALUES (?, ?, ?, ?, ?, 0)`
  ).run(userId, input.fullName.trim(), email, input.phone?.trim() || null, input.city?.trim() || null);

  db.prepare(
    `INSERT INTO auth_credentials (user_id, password_hash) VALUES (?, ?)`
  ).run(userId, passwordHash);

  db.prepare(
    `INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, 'customer')`
  ).run(crypto.randomUUID(), userId);

  db.prepare(
    `INSERT INTO verification_tokens (id, user_id, token_hash, purpose, expires_at)
     VALUES (?, ?, ?, 'email_verify', ?)`
  ).run(crypto.randomUUID(), userId, hashToken(rawToken), expiresAt);

  const verifyUrl = `${input.siteUrl}/auth/verify?token=${rawToken}`;
  const mailResult = await dispatchTransactionalEmail({
    to: email,
    eyebrow: "Registration",
    heading: "Welcome to Your Private Residence Portal",
    subject: "Confirm your email to complete account activation",
    bodyHtml: `<p>Dear ${input.fullName},</p><p>Your customer portal profile is ready. Click below to verify your email address.</p>`,
    ctaLabel: "Verify Email Address",
    ctaUrl: verifyUrl,
  });

  db.prepare(
    `INSERT INTO notifications (id, user_id, audience, channel, event_type, title, body, email_to, email_status)
     VALUES (?, ?, 'customer', 'email', 'registration_verify', ?, ?, ?, ?)`
  ).run(
    crypto.randomUUID(),
    userId,
    "Email verification dispatched",
    `Verification link created for ${email}: ${verifyUrl}`,
    email,
    mailResult.status
  );

  // Admin notification of new customer registration
  db.prepare(
    `INSERT INTO notifications (id, user_id, audience, channel, event_type, title, body, email_to, email_status)
     VALUES (?, NULL, 'admin', 'email', 'admin_new_customer', ?, ?, ?, 'demo_captured')`
  ).run(
    crypto.randomUUID(),
    `New Customer Registered: ${input.fullName}`,
    `Customer ${email} (${input.phone || "No phone"}) joined the portal.`,
    process.env.ADMIN_NOTIFICATION_EMAIL || "admin@edgelab.sample"
  );

  const profile = getLocalProfileByIdSync(userId)!;
  return { profile, verificationPreviewUrl: verifyUrl };
}

export async function authenticateLocalCredentials(
  emailRaw: string,
  password: string
): Promise<UserProfile | null> {
  const email = emailRaw.trim().toLowerCase();
  const db = getSqliteDb();

  const row = db
    .prepare(
      `SELECT p.id, c.password_hash
       FROM profiles p
       JOIN auth_credentials c ON c.user_id = p.id
       WHERE lower(p.email) = ?`
    )
    .get(email);

  if (!row) return null;
  const ok = verifyPassword(password, String(row.password_hash));
  if (!ok) return null;

  return getLocalProfileByIdSync(String(row.id));
}

export async function verifyEmailWithToken(rawToken: string): Promise<{
  success: boolean;
  email?: string;
  message: string;
}> {
  const db = getSqliteDb();
  const tokenHash = hashToken(rawToken);
  const nowIso = new Date().toISOString();

  const row = db
    .prepare(
      `SELECT vt.id, vt.user_id, vt.expires_at, vt.used_at, p.email
       FROM verification_tokens vt
       JOIN profiles p ON p.id = vt.user_id
       WHERE vt.token_hash = ? AND vt.purpose = 'email_verify'`
    )
    .get(tokenHash);

  if (!row) {
    return { success: false, message: "Verification link is invalid." };
  }
  if (row.used_at) {
    return {
      success: true,
      email: String(row.email),
      message: "Email address is already verified.",
    };
  }
  if (String(row.expires_at) < nowIso) {
    return { success: false, message: "Verification link has expired." };
  }

  db.prepare(`UPDATE profiles SET email_verified = 1, updated_at = datetime('now') WHERE id = ?`).run(
    String(row.user_id)
  );
  db.prepare(`UPDATE verification_tokens SET used_at = ? WHERE id = ?`).run(
    nowIso,
    String(row.id)
  );

  return {
    success: true,
    email: String(row.email),
    message: "Your email address has been verified.",
  };
}

export async function createPasswordResetRequest(
  emailRaw: string,
  siteUrl: string
): Promise<{ dispatched: boolean; resetPreviewUrl?: string }> {
  const email = emailRaw.trim().toLowerCase();
  const db = getSqliteDb();
  const user = db
    .prepare("SELECT id, full_name FROM profiles WHERE lower(email) = ?")
    .get(email);

  if (!user) {
    return { dispatched: true };
  }

  const rawToken = generateSecureToken();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60).toISOString();
  db.prepare(
    `INSERT INTO verification_tokens (id, user_id, token_hash, purpose, expires_at)
     VALUES (?, ?, ?, 'password_reset', ?)`
  ).run(crypto.randomUUID(), String(user.id), hashToken(rawToken), expiresAt);

  const resetUrl = `${siteUrl}/auth/reset-password?token=${rawToken}`;
  const mailRes = await dispatchTransactionalEmail({
    to: email,
    eyebrow: "Account Security",
    heading: "Reset Your Account Password",
    subject: "Password reset request",
    bodyHtml: `<p>Dear ${user.full_name},</p><p>Use the secure link below within 60 minutes to set a new password.</p>`,
    ctaLabel: "Reset Password",
    ctaUrl: resetUrl,
  });

  db.prepare(
    `INSERT INTO notifications (id, user_id, audience, channel, event_type, title, body, email_to, email_status)
     VALUES (?, ?, 'customer', 'email', 'password_reset', ?, ?, ?, ?)`
  ).run(
    crypto.randomUUID(),
    String(user.id),
    "Password reset link issued",
    `Reset URL issued for ${email}: ${resetUrl}`,
    email,
    mailRes.status
  );

  return { dispatched: true, resetPreviewUrl: resetUrl };
}

export async function completePasswordReset(
  rawToken: string,
  newPassword: string
): Promise<{ success: boolean; message: string }> {
  const db = getSqliteDb();
  const tokenHash = hashToken(rawToken);
  const nowIso = new Date().toISOString();

  const row = db
    .prepare(
      `SELECT id, user_id, expires_at, used_at
       FROM verification_tokens
       WHERE token_hash = ? AND purpose = 'password_reset'`
    )
    .get(tokenHash);

  if (!row || row.used_at || String(row.expires_at) < nowIso) {
    return { success: false, message: "Password reset token is invalid or expired." };
  }

  const newHash = hashPassword(newPassword);
  db.prepare(
    `UPDATE auth_credentials SET password_hash = ?, updated_at = datetime('now') WHERE user_id = ?`
  ).run(newHash, String(row.user_id));

  db.prepare(`UPDATE verification_tokens SET used_at = ? WHERE id = ?`).run(
    nowIso,
    String(row.id)
  );

  return { success: true, message: "Password updated successfully. You may now sign in." };
}

export async function updateCustomerProfileRecord(
  userId: string,
  patch: {
    fullName?: string;
    phone?: string | null;
    city?: string | null;
    address?: string | null;
    panMasked?: string | null;
  }
): Promise<UserProfile> {
  if (isSupabaseServerConfigured()) {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("profiles")
      .update({
        full_name: patch.fullName,
        phone: patch.phone,
        city: patch.city,
        address: patch.address,
        pan_masked: patch.panMasked,
      })
      .eq("id", userId)
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Update failed.");
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);
    return mapProfileRow(
      data,
      ((roles ?? []).map((r) => r.role) as UserRole[]) || ["customer"]
    );
  }

  const db = getSqliteDb();
  const current = getLocalProfileByIdSync(userId);
  if (!current) throw new Error("Profile not found.");

  db.prepare(`
    UPDATE profiles
    SET full_name = ?, phone = ?, city = ?, address = ?, pan_masked = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    patch.fullName?.trim() || current.fullName,
    patch.phone !== undefined ? patch.phone : current.phone,
    patch.city !== undefined ? patch.city : current.city,
    patch.address !== undefined ? patch.address : current.address,
    patch.panMasked !== undefined ? patch.panMasked : current.panMasked,
    userId
  );

  return getLocalProfileByIdSync(userId)!;
}
