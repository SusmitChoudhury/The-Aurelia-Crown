import crypto from "node:crypto";
import { DEFAULT_PROJECT_ID, getSqliteDb, releaseExpiredLocks } from "@/lib/db/sqlite-engine";
import {
  mapAuditLogRow,
  mapBookingRow,
  mapEnquiryRow,
  mapNotificationRow,
  mapPaymentRow,
  mapProfileRow,
  mapRefundRow,
  mapRoomRow,
  mapSiteVisitRow,
  mapUnitRow,
} from "@/lib/db/mappers";
import type {
  AmenityItem,
  AuditLogRecord,
  BookingRecord,
  BookingStatus,
  EnquiryRecord,
  NotificationRecord,
  PaymentRecord,
  ProjectConfig,
  RefundRecord,
  RoomConfig,
  SavedApartmentRecord,
  SiteVisitRecord,
  UserProfile,
  UserRole,
} from "@/types/domain";
import {
  getApartmentTypesCatalog,
  getProjectConfig,
} from "@/lib/db/public-repo";
import { getBookingsForCustomer, getPaymentsForCustomer } from "@/lib/db/booking-payment-repo";
import { dispatchTransactionalEmail } from "@/lib/email/mailer";
import { hashPassword } from "@/lib/auth/session";
import { csvEscape, formatInrExact } from "@/lib/utils";

/* ============================================================================
 * CUSTOMER ENGAGEMENT: Saved Residences, Enquiries, Site Visits, Notifications
 * ==========================================================================*/

export async function getCustomerDashboardData(userId: string) {
  releaseExpiredLocks();
  const db = getSqliteDb();

  const bookings = getBookingsForCustomer(userId);
  const payments = getPaymentsForCustomer(userId);

  const refundRows = db
    .prepare(
      `SELECT r.*, b.booking_reference
       FROM refunds r
       JOIN bookings b ON b.id = r.booking_id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`
    )
    .all(userId);

  const savedRows = db
    .prepare(`SELECT * FROM saved_apartments WHERE user_id = ? ORDER BY created_at DESC`)
    .all(userId);
  const catalog = await getApartmentTypesCatalog();
  const savedApartments: SavedApartmentRecord[] = savedRows.map((row) => ({
    id: String(row.id),
    userId: String(row.user_id),
    apartmentTypeId: String(row.apartment_type_id),
    apartmentUnitId: row.apartment_unit_id ? String(row.apartment_unit_id) : null,
    notes: row.notes ? String(row.notes) : null,
    createdAt: String(row.created_at),
    apartmentType: catalog.find((c) => c.id === String(row.apartment_type_id)),
  }));

  const enquiries = db
    .prepare(`SELECT * FROM enquiries WHERE user_id = ? ORDER BY created_at DESC`)
    .all(userId)
    .map(mapEnquiryRow);

  const siteVisits = db
    .prepare(`SELECT * FROM site_visit_requests WHERE user_id = ? ORDER BY created_at DESC`)
    .all(userId)
    .map(mapSiteVisitRow);

  const notifications = db
    .prepare(
      `SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30`
    )
    .all(userId)
    .map(mapNotificationRow);

  return {
    bookings,
    payments,
    refunds: refundRows.map(mapRefundRow),
    savedApartments,
    enquiries,
    siteVisits,
    notifications,
  };
}

export function toggleSavedApartment(input: {
  userId: string;
  apartmentTypeId: string;
  apartmentUnitId?: string | null;
  notes?: string | null;
}): { saved: boolean } {
  const db = getSqliteDb();
  const existing = db
    .prepare(
      "SELECT id FROM saved_apartments WHERE user_id = ? AND apartment_type_id = ?"
    )
    .get(input.userId, input.apartmentTypeId);

  if (existing) {
    db.prepare("DELETE FROM saved_apartments WHERE id = ?").run(String(existing.id));
    return { saved: false };
  }

  db.prepare(
    `INSERT INTO saved_apartments (id, user_id, apartment_type_id, apartment_unit_id, notes)
     VALUES (?, ?, ?, ?, ?)`
  ).run(
    crypto.randomUUID(),
    input.userId,
    input.apartmentTypeId,
    input.apartmentUnitId || null,
    input.notes || null
  );
  return { saved: true };
}

export async function createEnquiryRecord(input: {
  userId?: string | null;
  apartmentTypeId?: string | null;
  fullName: string;
  email: string;
  phone: string;
  preferredChannel: "whatsapp" | "phone" | "email";
  message?: string;
  sourcePage?: string;
}): Promise<EnquiryRecord> {
  const db = getSqliteDb();
  const project = await getProjectConfig();
  const id = crypto.randomUUID();

  db.prepare(
    `INSERT INTO enquiries (
      id, project_id, user_id, apartment_type_id, full_name, email, phone,
      preferred_channel, message, source_page, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`
  ).run(
    id,
    DEFAULT_PROJECT_ID,
    input.userId || null,
    input.apartmentTypeId || null,
    input.fullName.trim(),
    input.email.trim().toLowerCase(),
    input.phone.trim(),
    input.preferredChannel,
    input.message?.trim() || null,
    input.sourcePage || "website"
  );

  await dispatchTransactionalEmail({
    to: project.contactEmail,
    eyebrow: "New Enquiry",
    heading: `Concierge Lead from ${input.fullName}`,
    subject: `New Enquiry: ${input.fullName} (${input.preferredChannel.toUpperCase()})`,
    projectName: project.projectName,
    bodyHtml: `<p><strong>Name:</strong> ${input.fullName}<br/><strong>Phone:</strong> ${input.phone}<br/><strong>Email:</strong> ${input.email}<br/><strong>Channel:</strong> ${input.preferredChannel}</p><p>${input.message || "Requested a residence consultation."}</p>`,
  });

  db.prepare(
    `INSERT INTO notifications (id, user_id, audience, channel, event_type, title, body, email_to, email_status)
     VALUES (?, NULL, 'admin', 'email', 'admin_new_enquiry', ?, ?, ?, 'demo_captured')`
  ).run(
    crypto.randomUUID(),
    `New Enquiry: ${input.fullName}`,
    `${input.preferredChannel.toUpperCase()} callback requested (${input.phone}). ${input.message || ""}`,
    project.contactEmail
  );

  return mapEnquiryRow(db.prepare("SELECT * FROM enquiries WHERE id = ?").get(id)!);
}

export async function createSiteVisitRequest(input: {
  userId?: string | null;
  apartmentTypeId?: string | null;
  fullName: string;
  email: string;
  phone: string;
  preferredDate: string;
  preferredSlot: string;
  visitorsCount: number;
  notes?: string;
}): Promise<SiteVisitRecord> {
  const db = getSqliteDb();
  const project = await getProjectConfig();
  const id = crypto.randomUUID();

  db.prepare(
    `INSERT INTO site_visit_requests (
      id, project_id, user_id, apartment_type_id, full_name, email, phone,
      preferred_date, preferred_slot, visitors_count, notes, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'requested')`
  ).run(
    id,
    DEFAULT_PROJECT_ID,
    input.userId || null,
    input.apartmentTypeId || null,
    input.fullName.trim(),
    input.email.trim().toLowerCase(),
    input.phone.trim(),
    input.preferredDate,
    input.preferredSlot,
    Math.min(10, Math.max(1, input.visitorsCount || 2)),
    input.notes?.trim() || null
  );

  await dispatchTransactionalEmail({
    to: input.email.trim(),
    eyebrow: "Private Site Visit",
    heading: `Site Visit Request Received (${input.preferredDate})`,
    subject: `Site Visit Scheduled • ${input.preferredDate} (${input.preferredSlot})`,
    projectName: project.projectName,
    bodyHtml: `<p>Dear ${input.fullName},</p><p>Our residence concierge received your private viewing request for <strong>${input.preferredDate}</strong> (${input.preferredSlot}).</p>`,
  });

  db.prepare(
    `INSERT INTO notifications (id, user_id, audience, channel, event_type, title, body, email_to, email_status)
     VALUES (?, NULL, 'admin', 'email', 'admin_new_site_visit', ?, ?, ?, 'demo_captured')`
  ).run(
    crypto.randomUUID(),
    `Private Site Visit Request: ${input.fullName}`,
    `Requested ${input.preferredDate} (${input.preferredSlot}) for ${input.visitorsCount} guests.`,
    project.contactEmail
  );

  return mapSiteVisitRow(
    db.prepare("SELECT * FROM site_visit_requests WHERE id = ?").get(id)!
  );
}

export function markNotificationsAsRead(userId: string, isAdmin = false) {
  const db = getSqliteDb();
  if (isAdmin) {
    db.prepare(`UPDATE notifications SET is_read = 1 WHERE audience = 'admin'`).run();
  } else {
    db.prepare(`UPDATE notifications SET is_read = 1 WHERE user_id = ?`).run(userId);
  }
}

/* ============================================================================
 * ADMIN PLATFORM OPERATIONS (Strict RBAC + Audit Logging)
 * ==========================================================================*/

export function writeAdminAuditLog(params: {
  actorUserId: string;
  action: string;
  entityTable: string;
  entityId?: string | null;
  before?: unknown;
  after?: unknown;
}) {
  const db = getSqliteDb();
  db.prepare(
    `INSERT INTO admin_audit_logs (id, actor_user_id, action, entity_table, entity_id, before_json, after_json)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    crypto.randomUUID(),
    params.actorUserId,
    params.action,
    params.entityTable,
    params.entityId || null,
    params.before !== undefined ? JSON.stringify(params.before) : null,
    params.after !== undefined ? JSON.stringify(params.after) : null
  );
}

export async function getAdminOverviewDashboard() {
  releaseExpiredLocks();
  const db = getSqliteDb();

  const count = (sql: string) => Number((db.prepare(sql).get() as { c: number }).c);

  const stats = {
    registeredUsers: count(
      `SELECT COUNT(*) AS c FROM profiles p JOIN user_roles r ON r.user_id = p.id WHERE r.role = 'customer'`
    ),
    totalBookings: count(`SELECT COUNT(*) AS c FROM bookings`),
    pendingBookings: count(
      `SELECT COUNT(*) AS c FROM bookings WHERE status IN ('draft', 'pending_payment', 'payment_verification_pending')`
    ),
    confirmedBookings: count(
      `SELECT COUNT(*) AS c FROM bookings WHERE status = 'confirmed'`
    ),
    successfulPayments: count(
      `SELECT COUNT(*) AS c FROM payments WHERE status = 'verified'`
    ),
    failedPayments: count(
      `SELECT COUNT(*) AS c FROM payments WHERE status = 'failed'`
    ),
    totalEnquiries: count(`SELECT COUNT(*) AS c FROM enquiries`),
    totalSiteVisits: count(`SELECT COUNT(*) AS c FROM site_visit_requests`),
    verifiedRevenueInr: Number(
      (
        db
          .prepare(
            `SELECT COALESCE(SUM(amount_inr), 0) AS s FROM payments WHERE status = 'verified'`
          )
          .get() as { s: number }
      ).s
    ),
    totalUnits: count(`SELECT COUNT(*) AS c FROM apartment_units WHERE status <> 'archived'`),
    availableUnits: count(`SELECT COUNT(*) AS c FROM apartment_units WHERE status = 'available'`),
    lockedUnits: count(`SELECT COUNT(*) AS c FROM apartment_units WHERE status = 'locked'`),
    bookedUnits: count(`SELECT COUNT(*) AS c FROM apartment_units WHERE status IN ('booked', 'sold')`),
    holdUnits: count(`SELECT COUNT(*) AS c FROM apartment_units WHERE status = 'hold'`),
    totalRoomsConfigured: count(`SELECT COUNT(*) AS c FROM rooms`),
    totalRoomsInventory: Number(
      (
        db
          .prepare(
            `SELECT COUNT(*) AS c FROM apartment_units u JOIN rooms r ON r.apartment_type_id = u.apartment_type_id WHERE u.status <> 'archived'`
          )
          .get() as { c: number }
      ).c
    ),
    availableRoomsInventory: Number(
      (
        db
          .prepare(
            `SELECT COUNT(*) AS c FROM apartment_units u JOIN rooms r ON r.apartment_type_id = u.apartment_type_id WHERE u.status = 'available'`
          )
          .get() as { c: number }
      ).c
    ),
  };

  const customers = db
    .prepare(
      `SELECT p.*, GROUP_CONCAT(r.role) AS roles_csv
       FROM profiles p
       LEFT JOIN user_roles r ON r.user_id = p.id
       GROUP BY p.id
       ORDER BY p.created_at DESC`
    )
    .all()
    .map((row) =>
      mapProfileRow(
        row,
        String(row.roles_csv || "customer")
          .split(",")
          .filter(Boolean) as UserRole[]
      )
    );

  const bookings: BookingRecord[] = db
    .prepare(
      `SELECT b.*, at.name AS apartment_type_name, at.code AS apartment_code, au.unit_code
       FROM bookings b
       JOIN apartment_types at ON at.id = b.apartment_type_id
       LEFT JOIN apartment_units au ON au.id = b.apartment_unit_id
       ORDER BY b.created_at DESC`
    )
    .all()
    .map(mapBookingRow);

  const payments: PaymentRecord[] = db
    .prepare(
      `SELECT p.*, b.booking_reference
       FROM payments p
       JOIN bookings b ON b.id = p.booking_id
       ORDER BY p.created_at DESC`
    )
    .all()
    .map(mapPaymentRow);

  const refunds: RefundRecord[] = db
    .prepare(
      `SELECT r.*, b.booking_reference
       FROM refunds r
       JOIN bookings b ON b.id = r.booking_id
       ORDER BY r.created_at DESC`
    )
    .all()
    .map(mapRefundRow);

  const enquiries: EnquiryRecord[] = db
    .prepare(`SELECT * FROM enquiries ORDER BY created_at DESC`)
    .all()
    .map(mapEnquiryRow);

  const siteVisits: SiteVisitRecord[] = db
    .prepare(`SELECT * FROM site_visit_requests ORDER BY created_at DESC`)
    .all()
    .map(mapSiteVisitRow);

  const notifications: NotificationRecord[] = db
    .prepare(`SELECT * FROM notifications ORDER BY created_at DESC LIMIT 50`)
    .all()
    .map(mapNotificationRow);

  const auditLogs: AuditLogRecord[] = db
    .prepare(
      `SELECT l.*, p.email AS actor_email
       FROM admin_audit_logs l
       LEFT JOIN profiles p ON p.id = l.actor_user_id
       ORDER BY l.created_at DESC LIMIT 50`
    )
    .all()
    .map(mapAuditLogRow);

  const rooms: RoomConfig[] = db
    .prepare(`SELECT * FROM rooms ORDER BY apartment_type_id, sort_order ASC`)
    .all()
    .map(mapRoomRow);

  return {
    stats,
    customers,
    bookings,
    payments,
    refunds,
    enquiries,
    siteVisits,
    notifications,
    auditLogs,
    rooms,
  };
}

export function adminUpdateRoom(
  actorUserId: string,
  roomId: string,
  patch: {
    name?: string;
    dimensionsLabel?: string | null;
    areaLabel?: string | null;
    description?: string;
    interiorImageUrl?: string;
  }
): RoomConfig {
  const db = getSqliteDb();
  const before = db.prepare("SELECT * FROM rooms WHERE id = ?").get(roomId);
  if (!before) throw new Error("Room not found.");

  db.prepare(
    `UPDATE rooms SET
      name = ?,
      dimensions_label = ?,
      area_label = ?,
      description = ?,
      interior_image_url = ?
     WHERE id = ?`
  ).run(
    patch.name?.trim() || String(before.name),
    patch.dimensionsLabel !== undefined
      ? patch.dimensionsLabel
      : (before.dimensions_label as string | null),
    patch.areaLabel !== undefined
      ? patch.areaLabel
      : (before.area_label as string | null),
    patch.description ?? String(before.description ?? ""),
    patch.interiorImageUrl ?? String(before.interior_image_url ?? "/images/warm-living.jpg"),
    roomId
  );

  const after = db.prepare("SELECT * FROM rooms WHERE id = ?").get(roomId)!;
  writeAdminAuditLog({
    actorUserId,
    action: "UPDATE_ROOM",
    entityTable: "rooms",
    entityId: roomId,
    before,
    after: patch,
  });
  return mapRoomRow(after);
}

export async function adminUpdateProjectConfig(
  actorUserId: string,
  patch: Partial<ProjectConfig>
) {
  const before = await getProjectConfig();
  const db = getSqliteDb();

  db.prepare(
    `UPDATE projects SET
      builder_name = ?,
      project_name = ?,
      tagline = ?,
      logo_url = ?,
      location_label = ?,
      address = ?,
      connectivity_json = ?,
      rera_number = ?,
      possession_date = ?,
      construction_specs_json = ?,
      booking_terms = ?,
      contact_phone = ?,
      contact_whatsapp = ?,
      contact_email = ?,
      is_live_payment_enabled = ?,
      show_demo_inventory = ?,
      updated_at = datetime('now')
    WHERE id = ?`
  ).run(
    patch.builderName ?? before.builderName,
    patch.projectName ?? before.projectName,
    patch.tagline ?? before.tagline,
    patch.logoUrl !== undefined ? patch.logoUrl : before.logoUrl,
    patch.locationLabel ?? before.locationLabel,
    patch.address !== undefined ? patch.address : before.address,
    JSON.stringify(patch.connectivity ?? before.connectivity),
    patch.reraNumber !== undefined ? patch.reraNumber : before.reraNumber,
    patch.possessionDate !== undefined ? patch.possessionDate : before.possessionDate,
    JSON.stringify(patch.constructionSpecs ?? before.constructionSpecs),
    patch.bookingTerms ?? before.bookingTerms,
    patch.contactPhone ?? before.contactPhone,
    patch.contactWhatsapp ?? before.contactWhatsapp,
    patch.contactEmail ?? before.contactEmail,
    (patch.isLivePaymentEnabled ?? before.isLivePaymentEnabled) ? 1 : 0,
    (patch.showDemoInventory ?? before.showDemoInventory) ? 1 : 0,
    before.id
  );

  const after = await getProjectConfig();
  writeAdminAuditLog({
    actorUserId,
    action: "UPDATE_PROJECT_CONFIG",
    entityTable: "projects",
    entityId: before.id,
    before,
    after,
  });
  return after;
}

export async function adminUpdateApartmentType(
  actorUserId: string,
  id: string,
  patch: {
    name?: string;
    tagline?: string;
    description?: string;
    startingPriceInr?: number;
    bookingAmountInr?: number | null;
    carpetAreaLabel?: string | null;
    dimensionsLabel?: string | null;
    floorRangeLabel?: string | null;
    floorPlanUrl?: string | null;
    isActive?: boolean;
    modelUrl?: string | null;
    modelFormat?: "procedural" | "glb" | "gltf";
  }
) {
  const db = getSqliteDb();
  const before = db.prepare("SELECT * FROM apartment_types WHERE id = ?").get(id);
  if (!before) throw new Error("Apartment category not found.");

  db.prepare(
    `UPDATE apartment_types SET
      name = ?,
      tagline = ?,
      description = ?,
      starting_price_inr = ?,
      booking_amount_inr = ?,
      carpet_area_label = ?,
      dimensions_label = ?,
      floor_range_label = ?,
      floor_plan_url = ?,
      is_active = ?,
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    patch.name ?? String(before.name),
    patch.tagline ?? String(before.tagline ?? ""),
    patch.description ?? String(before.description ?? ""),
    patch.startingPriceInr ?? Number(before.starting_price_inr),
    patch.bookingAmountInr !== undefined
      ? patch.bookingAmountInr
      : (before.booking_amount_inr as number | null),
    patch.carpetAreaLabel !== undefined
      ? patch.carpetAreaLabel
      : (before.carpet_area_label as string | null),
    patch.dimensionsLabel !== undefined
      ? patch.dimensionsLabel
      : (before.dimensions_label as string | null),
    patch.floorRangeLabel !== undefined
      ? patch.floorRangeLabel
      : (before.floor_range_label as string | null),
    patch.floorPlanUrl !== undefined
      ? patch.floorPlanUrl
      : (before.floor_plan_url as string | null),
    patch.isActive !== undefined ? (patch.isActive ? 1 : 0) : Number(before.is_active),
    id
  );

  if (patch.modelFormat || patch.modelUrl !== undefined) {
    db.prepare(
      `UPDATE apartment_models
       SET format = COALESCE(?, format),
           model_url = ?,
           version = version + 1,
           updated_at = datetime('now')
       WHERE apartment_type_id = ?`
    ).run(patch.modelFormat || null, patch.modelUrl ?? null, id);
  }

  writeAdminAuditLog({
    actorUserId,
    action: "UPDATE_APARTMENT_TYPE",
    entityTable: "apartment_types",
    entityId: id,
    before,
    after: patch,
  });
}

export function adminUpsertApartmentUnit(
  actorUserId: string,
  input: {
    id?: string;
    apartmentTypeId: string;
    unitCode: string;
    towerLabel?: string | null;
    floorNumberLabel?: string | null;
    facing?: string | null;
    listedPriceInr?: number | null;
    bookingAmountInr?: number | null;
    status?: "available" | "hold" | "booked" | "sold" | "archived";
    isDemoUnit?: boolean;
    notes?: string | null;
  }
) {
  const db = getSqliteDb();
  if (input.id) {
    const before = db.prepare("SELECT * FROM apartment_units WHERE id = ?").get(input.id);
    if (!before) throw new Error("Unit not found.");
    db.prepare(
      `UPDATE apartment_units SET
        unit_code = ?, tower_label = ?, floor_number_label = ?, facing = ?,
        listed_price_inr = ?, booking_amount_inr = ?, status = ?, is_demo_unit = ?,
        notes = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      input.unitCode.trim(),
      input.towerLabel ?? null,
      input.floorNumberLabel ?? null,
      input.facing ?? null,
      input.listedPriceInr ?? null,
      input.bookingAmountInr ?? null,
      input.status ?? String(before.status),
      input.isDemoUnit !== undefined ? (input.isDemoUnit ? 1 : 0) : Number(before.is_demo_unit),
      input.notes ?? null,
      input.id
    );
    writeAdminAuditLog({
      actorUserId,
      action: "UPDATE_UNIT",
      entityTable: "apartment_units",
      entityId: input.id,
      before,
      after: input,
    });
    return mapUnitRow(
      db.prepare("SELECT * FROM apartment_units WHERE id = ?").get(input.id)!
    );
  }

  const newId = crypto.randomUUID();
  db.prepare(
    `INSERT INTO apartment_units (
      id, project_id, apartment_type_id, unit_code, tower_label, floor_number_label,
      facing, listed_price_inr, booking_amount_inr, status, is_demo_unit, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    newId,
    DEFAULT_PROJECT_ID,
    input.apartmentTypeId,
    input.unitCode.trim(),
    input.towerLabel ?? null,
    input.floorNumberLabel ?? null,
    input.facing ?? null,
    input.listedPriceInr ?? null,
    input.bookingAmountInr ?? null,
    input.status ?? "available",
    input.isDemoUnit !== undefined ? (input.isDemoUnit ? 1 : 0) : 0,
    input.notes ?? null
  );
  writeAdminAuditLog({
    actorUserId,
    action: "CREATE_UNIT",
    entityTable: "apartment_units",
    entityId: newId,
    after: input,
  });
  return mapUnitRow(
    db.prepare("SELECT * FROM apartment_units WHERE id = ?").get(newId)!
  );
}

export function adminUpsertAmenity(
  actorUserId: string,
  input: {
    id?: string;
    category: AmenityItem["category"];
    title: string;
    subtitle?: string;
    description?: string;
    imageUrl?: string | null;
    isBuilderSupplied?: boolean;
  }
) {
  const db = getSqliteDb();
  if (input.id) {
    db.prepare(
      `UPDATE amenities SET category = ?, title = ?, subtitle = ?, description = ?, image_url = ?, is_builder_supplied = ? WHERE id = ?`
    ).run(
      input.category,
      input.title,
      input.subtitle ?? "",
      input.description ?? "",
      input.imageUrl ?? null,
      input.isBuilderSupplied ? 1 : 0,
      input.id
    );
    writeAdminAuditLog({
      actorUserId,
      action: "UPDATE_AMENITY",
      entityTable: "amenities",
      entityId: input.id,
      after: input,
    });
    return;
  }
  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO amenities (id, project_id, category, title, subtitle, description, image_url, is_builder_supplied, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 99)`
  ).run(
    id,
    DEFAULT_PROJECT_ID,
    input.category,
    input.title,
    input.subtitle ?? "",
    input.description ?? "",
    input.imageUrl ?? "/images/amenities-club.jpg",
    input.isBuilderSupplied ? 1 : 0
  );
  writeAdminAuditLog({
    actorUserId,
    action: "CREATE_AMENITY",
    entityTable: "amenities",
    entityId: id,
    after: input,
  });
}

export function adminAddGalleryImage(
  actorUserId: string,
  input: {
    category: "exterior" | "interior" | "amenity" | "lifestyle" | "floorplan";
    title: string;
    caption?: string;
    imageUrl: string;
    apartmentTypeId?: string | null;
  }
) {
  const db = getSqliteDb();
  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO apartment_images (id, project_id, apartment_type_id, category, title, caption, image_url, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, 99)`
  ).run(
    id,
    DEFAULT_PROJECT_ID,
    input.apartmentTypeId || null,
    input.category,
    input.title,
    input.caption || "",
    input.imageUrl
  );
  writeAdminAuditLog({
    actorUserId,
    action: "ADD_GALLERY_IMAGE",
    entityTable: "apartment_images",
    entityId: id,
    after: input,
  });
}

const PERMITTED_ADMIN_STATUS_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  draft: ["pending_payment", "cancelled"],
  pending_payment: ["payment_verification_pending", "confirmed", "failed", "cancelled"],
  payment_verification_pending: ["confirmed", "failed", "cancelled"],
  confirmed: ["refund_requested", "cancelled"],
  failed: ["pending_payment", "cancelled"],
  cancelled: [],
  refund_requested: ["refunded", "confirmed"],
  refunded: [],
};

export function adminUpdateBookingStatus(
  actorUserId: string,
  bookingId: string,
  nextStatus: BookingStatus
) {
  const db = getSqliteDb();
  const row = db.prepare("SELECT * FROM bookings WHERE id = ?").get(bookingId);
  if (!row) throw new Error("Booking not found.");
  const current = String(row.status) as BookingStatus;

  if (
    current !== nextStatus &&
    !PERMITTED_ADMIN_STATUS_TRANSITIONS[current]?.includes(nextStatus)
  ) {
    throw new Error(
      `Status transition from "${current}" to "${nextStatus}" is not permitted.`
    );
  }

  db.exec("BEGIN IMMEDIATE TRANSACTION");
  try {
    db.prepare(
      `UPDATE bookings SET status = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(nextStatus, bookingId);

    if (row.apartment_unit_id) {
      if (nextStatus === "cancelled" || nextStatus === "refunded" || nextStatus === "failed") {
        db.prepare(
          `UPDATE apartment_units SET status = 'available', locked_by_user_id = NULL, locked_until = NULL WHERE id = ?`
        ).run(String(row.apartment_unit_id));
      } else if (nextStatus === "confirmed") {
        db.prepare(
          `UPDATE apartment_units SET status = 'booked', locked_by_user_id = NULL, locked_until = NULL WHERE id = ?`
        ).run(String(row.apartment_unit_id));
      }
    }

    if (nextStatus === "refunded") {
      db.prepare(
        `UPDATE refunds SET status = 'processed', processed_by = ?, processed_at = datetime('now') WHERE booking_id = ? AND status IN ('requested', 'processing')`
      ).run(actorUserId, bookingId);
      db.prepare(
        `UPDATE payments SET status = 'refunded', updated_at = datetime('now') WHERE booking_id = ? AND status = 'verified'`
      ).run(bookingId);
    }

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  writeAdminAuditLog({
    actorUserId,
    action: "UPDATE_BOOKING_STATUS",
    entityTable: "bookings",
    entityId: bookingId,
    before: { status: current },
    after: { status: nextStatus },
  });

  if (nextStatus === "refunded") {
    db.prepare(
      `INSERT INTO notifications (id, user_id, audience, channel, event_type, title, body, email_to, email_status)
       VALUES (?, ?, 'customer', 'email', 'refund_processed', ?, ?, ?, 'demo_captured')`
    ).run(
      crypto.randomUUID(),
      String(row.user_id),
      `Refund Processed • ${row.booking_reference}`,
      `Refund of ${formatInrExact(Number(row.booking_amount_inr))} completed and apartment allocation released.`,
      String(row.applicant_email)
    );
  }
}

export function adminUpdateLeadStatus(
  actorUserId: string,
  table: "enquiries" | "site_visit_requests",
  id: string,
  status: string
) {
  const db = getSqliteDb();
  if (table === "enquiries") {
    db.prepare(
      `UPDATE enquiries SET status = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(status, id);
  } else {
    db.prepare(
      `UPDATE site_visit_requests SET status = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(status, id);
  }
  writeAdminAuditLog({
    actorUserId,
    action: `UPDATE_${table.toUpperCase()}`,
    entityTable: table,
    entityId: id,
    after: { status },
  });
}

export function bootstrapAdminAccount(input: {
  fullName: string;
  email: string;
  password: string;
}): UserProfile {
  const email = input.email.trim().toLowerCase();
  const db = getSqliteDb();
  const existing = db
    .prepare("SELECT id FROM profiles WHERE lower(email) = ?")
    .get(email);

  let userId: string;
  if (existing) {
    userId = String(existing.id);
    db.prepare(
      `UPDATE auth_credentials SET password_hash = ?, updated_at = datetime('now') WHERE user_id = ?`
    ).run(hashPassword(input.password), userId);
    db.prepare(`UPDATE profiles SET email_verified = 1 WHERE id = ?`).run(userId);
  } else {
    userId = crypto.randomUUID();
    db.prepare(
      `INSERT INTO profiles (id, full_name, email, email_verified) VALUES (?, ?, ?, 1)`
    ).run(userId, input.fullName.trim(), email);
    db.prepare(
      `INSERT INTO auth_credentials (user_id, password_hash) VALUES (?, ?)`
    ).run(userId, hashPassword(input.password));
  }

  db.prepare(
    `INSERT OR IGNORE INTO user_roles (id, user_id, role) VALUES (?, ?, 'admin')`
  ).run(crypto.randomUUID(), userId);

  const profileRow = db.prepare("SELECT * FROM profiles WHERE id = ?").get(userId)!;
  return mapProfileRow(profileRow, ["admin"]);
}

export type AdminExportDatasetType =
  | "bookings"
  | "payments"
  | "customers"
  | "units"
  | "rooms"
  | "leads"
  | "audit";

export interface StructuredAdminExport {
  type: AdminExportDatasetType;
  title: string;
  subtitle: string;
  columns: { header: string; width: number }[];
  rows: string[][];
}

export function exportAdminStructuredDataset(params: {
  type: AdminExportDatasetType;
  statusFilter?: string;
  query?: string;
}): StructuredAdminExport {
  const db = getSqliteDb();
  const statusFilter = (params.statusFilter || "all").toLowerCase().trim();
  const q = (params.query || "").toLowerCase().trim();

  const matchesQuery = (row: string[]) =>
    !q || row.some((cell) => String(cell).toLowerCase().includes(q));

  if (params.type === "customers") {
    const raw = db.prepare("SELECT * FROM profiles ORDER BY created_at DESC").all();
    const columns = [
      { header: "Full Name", width: 145 },
      { header: "Email", width: 175 },
      { header: "Phone", width: 100 },
      { header: "City", width: 95 },
      { header: "Verified", width: 70 },
      { header: "Joined", width: 135 },
    ];
    const rows = raw
      .map((r) => [
        String(r.full_name ?? ""),
        String(r.email ?? ""),
        String(r.phone || "-"),
        String(r.city || "-"),
        r.email_verified ? "Verified" : "Pending",
        String(r.created_at ?? ""),
      ])
      .filter((r) => {
        const matchStatus =
          statusFilter === "all" || r[4].toLowerCase() === statusFilter;
        return matchStatus && matchesQuery(r);
      });
    return {
      type: "customers",
      title: "Registered Customers Directory",
      subtitle: `Filter: Status=${statusFilter}${q ? ` | Search="${q}"` : ""}`,
      columns,
      rows,
    };
  }

  if (params.type === "units") {
    const raw = db
      .prepare(
        `SELECT u.*, at.code AS apt_code, at.name AS apt_name
         FROM apartment_units u
         JOIN apartment_types at ON at.id = u.apartment_type_id
         ORDER BY at.sort_order ASC, u.unit_code ASC`
      )
      .all();
    const columns = [
      { header: "Unit Code", width: 92 },
      { header: "Tier", width: 85 },
      { header: "Wing / Enclave", width: 140 },
      { header: "Level", width: 85 },
      { header: "Facing", width: 125 },
      { header: "Listed INR", width: 95 },
      { header: "Token INR", width: 75 },
      { header: "Status", width: 65 },
    ];
    const rows = raw
      .filter((r) => statusFilter === "all" || String(r.status).toLowerCase() === statusFilter)
      .map((r) => [
        String(r.unit_code ?? ""),
        String(r.apt_code ?? ""),
        String(r.tower_label || "-"),
        String(r.floor_number_label || "-"),
        String(r.facing || "-"),
        String(r.listed_price_inr ?? "-"),
        String(r.booking_amount_inr ?? "-"),
        String(r.status ?? ""),
      ])
      .filter(matchesQuery);
    return {
      type: "units",
      title: "Building Unit Inventory Matrix",
      subtitle: `Filter: Status=${statusFilter}${q ? ` | Search="${q}"` : ""}`,
      columns,
      rows,
    };
  }

  if (params.type === "rooms") {
    const raw = db
      .prepare(
        `SELECT rm.*, at.code AS apt_code, at.name AS apt_name
         FROM rooms rm
         JOIN apartment_types at ON at.id = rm.apartment_type_id
         ORDER BY at.sort_order ASC, rm.sort_order ASC`
      )
      .all();
    const columns = [
      { header: "Config", width: 90 },
      { header: "Room Key", width: 110 },
      { header: "Room Name", width: 175 },
      { header: "Category", width: 95 },
      { header: "Dimensions", width: 145 },
      { header: "Area Label", width: 120 },
    ];
    const rows = raw
      .filter((r) => statusFilter === "all" || String(r.apt_code).toLowerCase() === statusFilter)
      .map((r) => [
        String(r.apt_code ?? ""),
        String(r.room_key ?? ""),
        String(r.name ?? ""),
        String(r.category ?? ""),
        String(r.dimensions_label || "Configurable"),
        String(r.area_label || "Configurable"),
      ])
      .filter(matchesQuery);
    return {
      type: "rooms",
      title: "Configured Room Specifications Schedule",
      subtitle: `Filter: Tier=${statusFilter}${q ? ` | Search="${q}"` : ""}`,
      columns,
      rows,
    };
  }

  if (params.type === "leads") {
    const enq = db
      .prepare(`SELECT 'Enquiry' AS kind, full_name, email, phone, preferred_channel AS detail, status, created_at FROM enquiries`)
      .all();
    const sv = db
      .prepare(`SELECT 'Site Visit' AS kind, full_name, email, phone, (preferred_date || ' ' || preferred_slot) AS detail, status, created_at FROM site_visit_requests`)
      .all();
    const merged = [...enq, ...sv].sort((a, b) =>
      String(b.created_at ?? "").localeCompare(String(a.created_at ?? ""))
    );
    const columns = [
      { header: "Type", width: 85 },
      { header: "Full Name", width: 135 },
      { header: "Email", width: 165 },
      { header: "Client Phone", width: 100 },
      { header: "Channel / Slot", width: 130 },
      { header: "Status", width: 70 },
      { header: "Submitted", width: 75 },
    ];
    const rows = merged
      .filter((r) => statusFilter === "all" || String(r.status).toLowerCase() === statusFilter)
      .map((r) => [
        String(r.kind ?? ""),
        String(r.full_name ?? ""),
        String(r.email ?? ""),
        String(r.phone ?? ""),
        String(r.detail ?? ""),
        String(r.status ?? ""),
        String(r.created_at ?? ""),
      ])
      .filter(matchesQuery);
    return {
      type: "leads",
      title: "Customer Enquiries & Site Visits",
      subtitle: `Filter: Status=${statusFilter}${q ? ` | Search="${q}"` : ""}`,
      columns,
      rows,
    };
  }

  if (params.type === "audit") {
    const raw = db
      .prepare(
        `SELECT a.*, p.email AS actor_email
         FROM admin_audit_logs a
         LEFT JOIN profiles p ON p.id = a.actor_user_id
         ORDER BY a.created_at DESC`
      )
      .all();
    const columns = [
      { header: "Action", width: 175 },
      { header: "Entity Table", width: 125 },
      { header: "Entity ID", width: 185 },
      { header: "Administrator", width: 155 },
      { header: "Timestamp", width: 120 },
    ];
    const rows = raw
      .map((r) => [
        String(r.action ?? ""),
        String(r.entity_table ?? ""),
        String(r.entity_id ?? ""),
        String(r.actor_email || "System"),
        String(r.created_at ?? ""),
      ])
      .filter(matchesQuery);
    return {
      type: "audit",
      title: "Administrator Audit Compliance Trail",
      subtitle: q ? `Search="${q}"` : "Complete Chronological Audit History",
      columns,
      rows,
    };
  }

  if (params.type === "payments") {
    const raw = db
      .prepare(
        `SELECT p.*, b.booking_reference
         FROM payments p
         JOIN bookings b ON b.id = p.booking_id
         ORDER BY p.created_at DESC`
      )
      .all();
    const columns = [
      { header: "Receipt No", width: 95 },
      { header: "Booking Ref", width: 98 },
      { header: "Provider", width: 85 },
      { header: "Order ID", width: 120 },
      { header: "Payment ID", width: 110 },
      { header: "Amount INR", width: 80 },
      { header: "Method", width: 70 },
      { header: "Status", width: 55 },
      { header: "Verified At", width: 49 },
    ];
    const rows = raw
      .filter((r) => statusFilter === "all" || String(r.status).toLowerCase() === statusFilter)
      .map((r) => [
        String(r.receipt_number || "-"),
        String(r.booking_reference ?? ""),
        String(r.provider ?? ""),
        String(r.razorpay_order_id ?? ""),
        String(r.razorpay_payment_id || "-"),
        String(r.amount_inr ?? "0"),
        String(r.method || "-"),
        String(r.status ?? ""),
        String(r.verified_at || "-"),
      ])
      .filter(matchesQuery);
    return {
      type: "payments",
      title: "Verified Payments & Receipts Ledger",
      subtitle: `Filter: Status=${statusFilter}${q ? ` | Search="${q}"` : ""}`,
      columns,
      rows,
    };
  }

  const raw = db
    .prepare(
      `SELECT b.*, at.name AS apt_name, au.unit_code
       FROM bookings b
       JOIN apartment_types at ON at.id = b.apartment_type_id
       LEFT JOIN apartment_units au ON au.id = b.apartment_unit_id
       ORDER BY b.created_at DESC`
    )
    .all();
  const columns = [
    { header: "Reference", width: 95 },
    { header: "Applicant", width: 110 },
    { header: "Email", width: 145 },
    { header: "Residence", width: 105 },
    { header: "Unit", width: 80 },
    { header: "Token INR", width: 70 },
    { header: "Unit INR", width: 80 },
    { header: "Status", width: 77 },
  ];
  const rows = raw
    .filter((r) => statusFilter === "all" || String(r.status).toLowerCase() === statusFilter)
    .map((r) => [
      String(r.booking_reference ?? ""),
      String(r.applicant_name ?? ""),
      String(r.applicant_email ?? ""),
      String(r.apt_name ?? ""),
      String(r.unit_code || "Category"),
      String(r.booking_amount_inr ?? "0"),
      String(r.indicative_unit_price_inr ?? "0"),
      String(r.status ?? ""),
    ])
    .filter(matchesQuery);
  return {
    type: "bookings",
    title: "Residence Pre-Bookings Ledger",
    subtitle: `Filter: Status=${statusFilter}${q ? ` | Search="${q}"` : ""}`,
    columns,
    rows,
  };
}

export function exportAdminCsv(
  type: AdminExportDatasetType,
  statusFilter = "all",
  query = ""
): string {
  const dataset = exportAdminStructuredDataset({ type, statusFilter, query });
  const headerLine = dataset.columns.map((c) => csvEscape(c.header)).join(",");
  const rowLines = dataset.rows.map((r) => r.map(csvEscape).join(","));
  return `\uFEFF${[headerLine, ...rowLines].join("\n")}`;
}
