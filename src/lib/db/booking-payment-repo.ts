import crypto from "node:crypto";
import {
  DEFAULT_PROJECT_ID,
  getSqliteDb,
  releaseExpiredLocks,
} from "@/lib/db/sqlite-engine";
import {
  mapApartmentTypeRow,
  mapBookingRow,
  mapPaymentRow,
  mapRefundRow,
  mapUnitRow,
} from "@/lib/db/mappers";
import type {
  ApartmentType,
  ApartmentUnit,
  BookingRecord,
  BookingStatus,
  PaymentRecord,
  RefundRecord,
} from "@/types/domain";
import {
  createServerPaymentOrder,
  verifyRazorpayCheckoutSignature,
} from "@/lib/payments/razorpay";
import { dispatchTransactionalEmail } from "@/lib/email/mailer";
import { getProjectConfig } from "@/lib/db/public-repo";
import { formatInrExact } from "@/lib/utils";

function generateBookingReference(): string {
  const d = new Date();
  const ym = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}`;
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `ELR-${ym}-${rand}`;
}

function generateReceiptNumber(): string {
  const rand = crypto.randomInt(100000, 999999);
  return `ELR-RCPT-${rand}`;
}

/**
 * Step 1-8 of Pre-Booking Workflow:
 * Creates a uniquely referenced pre-booking with transactional inventory locking,
 * payment timeout (15 min), and duplicate-booking protection.
 */
export async function createPreBookingWithLock(input: {
  userId: string;
  apartmentTypeId: string;
  apartmentUnitId?: string | null;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  coApplicantName?: string;
  address?: string;
  notes?: string;
  termsAccepted: boolean;
}): Promise<BookingRecord> {
  if (!input.termsAccepted) {
    throw new Error("Booking terms must be accepted before proceeding.");
  }

  releaseExpiredLocks();
  const db = getSqliteDb();
  const project = await getProjectConfig();

  const aptType = db
    .prepare("SELECT * FROM apartment_types WHERE id = ? AND is_active = 1")
    .get(input.apartmentTypeId);
  if (!aptType) {
    throw new Error("Selected apartment category is unavailable.");
  }

  let chosenUnit: Record<string, unknown> | undefined;
  if (input.apartmentUnitId) {
    chosenUnit = db
      .prepare("SELECT * FROM apartment_units WHERE id = ? AND apartment_type_id = ?")
      .get(input.apartmentUnitId, input.apartmentTypeId);

    if (!chosenUnit) {
      throw new Error("Selected residence unit not found.");
    }

    const lockHeldByOther =
      chosenUnit.status === "locked" &&
      String(chosenUnit.locked_by_user_id) !== input.userId;

    if (
      chosenUnit.status !== "available" &&
      lockHeldByOther
    ) {
      throw new Error("This residence unit is currently held by another reservation.");
    }
    if (["booked", "sold", "hold", "archived"].includes(String(chosenUnit.status))) {
      throw new Error(`Residence unit ${chosenUnit.unit_code} is no longer available.`);
    }

    // Duplicate booking protection
    const duplicate = db
      .prepare(
        `SELECT id, booking_reference FROM bookings
         WHERE apartment_unit_id = ?
           AND status IN ('pending_payment', 'payment_verification_pending', 'confirmed')`
      )
      .get(input.apartmentUnitId);
    if (duplicate) {
      throw new Error(
        `Duplicate booking blocked: unit already has active reservation (${duplicate.booking_reference}).`
      );
    }
  }

  const bookingId = crypto.randomUUID();
  const bookingReference = generateBookingReference();
  const indicativeUnitPrice = Number(
    chosenUnit?.listed_price_inr ?? aptType.starting_price_inr
  );
  const bookingAmount = Number(
    chosenUnit?.booking_amount_inr ?? aptType.booking_amount_inr ?? 100000
  );
  const lockExpiresIso = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  const isDemoBooking = project.isLivePaymentEnabled ? 0 : 1;

  db.exec("BEGIN IMMEDIATE TRANSACTION");
  try {
    if (chosenUnit) {
      db.prepare(
        `UPDATE apartment_units
         SET status = 'locked', locked_by_user_id = ?, locked_until = ?, updated_at = datetime('now')
         WHERE id = ? AND status IN ('available', 'locked')`
      ).run(input.userId, lockExpiresIso, String(chosenUnit.id));
    }

    db.prepare(
      `INSERT INTO bookings (
        id, booking_reference, user_id, project_id, apartment_type_id, apartment_unit_id,
        applicant_name, applicant_email, applicant_phone, co_applicant_name, address, notes,
        terms_accepted, terms_accepted_at, booking_amount_inr, indicative_unit_price_inr,
        status, is_demo_booking, expires_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now'), ?, ?, 'pending_payment', ?, ?)`
    ).run(
      bookingId,
      bookingReference,
      input.userId,
      DEFAULT_PROJECT_ID,
      input.apartmentTypeId,
      chosenUnit ? String(chosenUnit.id) : null,
      input.applicantName.trim(),
      input.applicantEmail.trim().toLowerCase(),
      input.applicantPhone.trim(),
      input.coApplicantName?.trim() || null,
      input.address?.trim() || null,
      input.notes?.trim() || null,
      bookingAmount,
      indicativeUnitPrice,
      isDemoBooking,
      lockExpiresIso
    );

    db.prepare(
      `INSERT INTO booking_items (id, booking_id, item_type, label, amount_inr, metadata_json)
       VALUES (?, ?, 'pre_booking_token', ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      bookingId,
      `${aptType.name}${chosenUnit ? ` (${chosenUnit.unit_code})` : " (Category Priority)"} Pre-Booking Token`,
      bookingAmount,
      JSON.stringify({ demoMode: Boolean(isDemoBooking) })
    );

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  // Notifications & emails (customer + admin)
  const customerMail = await dispatchTransactionalEmail({
    to: input.applicantEmail.trim(),
    eyebrow: "Pre-Booking Created",
    heading: `Reservation ${bookingReference} Initiated`,
    subject: `Reservation ${bookingReference} — Complete Payment`,
    projectName: project.projectName,
    bodyHtml: `<p>Dear ${input.applicantName},</p><p>Your priority reservation <strong>${bookingReference}</strong> for <strong>${aptType.name}</strong> has been created with a 15-minute inventory lock.</p><p>Booking Token: <strong>${formatInrExact(bookingAmount)}</strong></p>`,
  });

  db.prepare(
    `INSERT INTO notifications (id, user_id, audience, channel, event_type, title, body, email_to, email_status)
     VALUES (?, ?, 'customer', 'email', 'booking_created', ?, ?, ?, ?)`
  ).run(
    crypto.randomUUID(),
    input.userId,
    `Pre-Booking ${bookingReference} Created`,
    `Priority lock active for ${aptType.name} (${formatInrExact(bookingAmount)}). Complete demo payment before lock expires.`,
    input.applicantEmail,
    customerMail.status
  );

  db.prepare(
    `INSERT INTO notifications (id, user_id, audience, channel, event_type, title, body, email_to, email_status)
     VALUES (?, NULL, 'admin', 'email', 'admin_new_booking', ?, ?, ?, 'demo_captured')`
  ).run(
    crypto.randomUUID(),
    `New Pre-Booking ${bookingReference}`,
    `${input.applicantName} initiated a ${aptType.name} reservation (${formatInrExact(bookingAmount)}).`,
    project.contactEmail
  );

  return getBookingByIdForUser(bookingId, input.userId, true)!;
}

export function getBookingByIdForUser(
  bookingId: string,
  userId: string,
  isAdmin = false
): BookingRecord | null {
  releaseExpiredLocks();
  const db = getSqliteDb();
  const row = db
    .prepare(
      `SELECT b.*, at.name AS apartment_type_name, at.code AS apartment_code, au.unit_code AS unit_code
       FROM bookings b
       JOIN apartment_types at ON at.id = b.apartment_type_id
       LEFT JOIN apartment_units au ON au.id = b.apartment_unit_id
       WHERE b.id = ?`
    )
    .get(bookingId);

  if (!row) return null;
  if (!isAdmin && String(row.user_id) !== userId) return null;
  return mapBookingRow(row);
}

export function getBookingsForCustomer(userId: string): BookingRecord[] {
  releaseExpiredLocks();
  const db = getSqliteDb();
  const rows = db
    .prepare(
      `SELECT b.*, at.name AS apartment_type_name, at.code AS apartment_code, au.unit_code AS unit_code
       FROM bookings b
       JOIN apartment_types at ON at.id = b.apartment_type_id
       LEFT JOIN apartment_units au ON au.id = b.apartment_unit_id
       WHERE b.user_id = ?
       ORDER BY b.created_at DESC`
    )
    .all(userId);
  return rows.map(mapBookingRow);
}

export function getPaymentsForCustomer(userId: string): PaymentRecord[] {
  const db = getSqliteDb();
  const rows = db
    .prepare(
      `SELECT p.*, b.booking_reference
       FROM payments p
       JOIN bookings b ON b.id = p.booking_id
       WHERE p.user_id = ?
       ORDER BY p.created_at DESC`
    )
    .all(userId);
  return rows.map(mapPaymentRow);
}

export async function createPaymentOrderForBooking(
  bookingId: string,
  userId: string
) {
  releaseExpiredLocks();
  const booking = getBookingByIdForUser(bookingId, userId, false);
  if (!booking) {
    throw new Error("Booking not found.");
  }
  if (!["pending_payment", "failed"].includes(booking.status)) {
    throw new Error(`Payment cannot be initiated for booking in status "${booking.status}".`);
  }
  if (booking.expiresAt && booking.expiresAt < new Date().toISOString()) {
    throw new Error("Reservation lock window expired. Please initiate a fresh reservation.");
  }

  const project = await getProjectConfig();
  const gatewayOrder = await createServerPaymentOrder({
    amountInr: booking.bookingAmountInr,
    bookingReference: booking.bookingReference,
    bookingId: booking.id,
    isLiveEnabled: project.isLivePaymentEnabled,
  });

  const db = getSqliteDb();
  const paymentId = crypto.randomUUID();
  db.prepare(
    `INSERT INTO payments (
      id, booking_id, user_id, provider, razorpay_order_id,
      amount_inr, currency, status, is_demo
    ) VALUES (?, ?, ?, ?, ?, ?, 'INR', 'created', ?)`
  ).run(
    paymentId,
    booking.id,
    userId,
    gatewayOrder.provider,
    gatewayOrder.orderId,
    booking.bookingAmountInr,
    gatewayOrder.isDemo ? 1 : 0
  );

  // Transition booking cleanly cleanly when returning after failed attempt
  db.prepare(
    `UPDATE bookings SET status = 'pending_payment', updated_at = datetime('now') WHERE id = ?`
  ).run(booking.id);

  return {
    paymentRecordId: paymentId,
    booking,
    ...gatewayOrder,
  };
}

export async function verifyAndConfirmBookingPayment(input: {
  userId: string;
  orderId: string;
  paymentId: string;
  signature: string;
  method?: string;
}): Promise<{ booking: BookingRecord; payment: PaymentRecord }> {
  const db = getSqliteDb();
  const paymentRow = db
    .prepare("SELECT * FROM payments WHERE razorpay_order_id = ?")
    .get(input.orderId);
  if (!paymentRow) {
    throw new Error("Payment order record not found.");
  }
  if (String(paymentRow.user_id) !== input.userId) {
    throw new Error("Unauthorized payment verification attempt.");
  }

  // Idempotency: if already verified, return cleanly
  if (String(paymentRow.status) === "verified") {
    const existingBooking = getBookingByIdForUser(
      String(paymentRow.booking_id),
      input.userId,
      false
    )!;
    return {
      booking: existingBooking,
      payment: mapPaymentRow(paymentRow),
    };
  }

  const isDemo = Boolean(paymentRow.is_demo);
  const validSig = verifyRazorpayCheckoutSignature({
    orderId: input.orderId,
    paymentId: input.paymentId,
    signature: input.signature,
    isDemo,
  });

  if (!validSig) {
    db.prepare(
      `UPDATE payments
       SET status = 'failed', raw_payload_json = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(JSON.stringify({ reason: "Signature verification failed" }), String(paymentRow.id));

    db.prepare(
      `UPDATE bookings
       SET status = 'failed', updated_at = datetime('now')
       WHERE id = ?`
    ).run(String(paymentRow.booking_id));

    throw new Error("Payment signature verification failed. Booking remains unconfirmed.");
  }

  const bookingRow = db
    .prepare("SELECT * FROM bookings WHERE id = ?")
    .get(String(paymentRow.booking_id));
  if (!bookingRow) {
    throw new Error("Associated booking missing.");
  }

  const receiptNumber = generateReceiptNumber();
  const nowIso = new Date().toISOString();

  db.exec("BEGIN IMMEDIATE TRANSACTION");
  try {
    db.prepare(
      `UPDATE payments
       SET razorpay_payment_id = ?, razorpay_signature = ?, method = ?,
           status = 'verified', receipt_number = ?, verified_at = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      input.paymentId,
      input.signature,
      input.method || "demo_upi",
      receiptNumber,
      nowIso,
      String(paymentRow.id)
    );

    db.prepare(
      `UPDATE bookings
       SET status = 'confirmed', expires_at = NULL, updated_at = datetime('now')
       WHERE id = ?`
    ).run(String(bookingRow.id));

    if (bookingRow.apartment_unit_id) {
      db.prepare(
        `UPDATE apartment_units
         SET status = 'booked', locked_by_user_id = NULL, locked_until = NULL, updated_at = datetime('now')
         WHERE id = ?`
      ).run(String(bookingRow.apartment_unit_id));
    }

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  const project = await getProjectConfig();
  const confirmedBooking = getBookingByIdForUser(
    String(bookingRow.id),
    input.userId,
    false
  )!;
  const updatedPayment = mapPaymentRow(
    db.prepare("SELECT * FROM payments WHERE id = ?").get(String(paymentRow.id))!
  );

  // Dispatch confirmation & receipt emails
  const receiptMail = await dispatchTransactionalEmail({
    to: confirmedBooking.applicantEmail,
    eyebrow: "Booking Confirmed",
    heading: `Confirmation & Receipt • ${receiptNumber}`,
    subject: `Booking Confirmed: ${confirmedBooking.bookingReference} (${receiptNumber})`,
    projectName: project.projectName,
    bodyHtml: `<p>Dear ${confirmedBooking.applicantName},</p><p>Your payment of <strong>${formatInrExact(
      confirmedBooking.bookingAmountInr
    )}</strong> has been verified server-side.</p><p><strong>Booking ID:</strong> ${
      confirmedBooking.bookingReference
    }<br/><strong>Receipt:</strong> ${receiptNumber}<br/><strong>Residence:</strong> ${
      confirmedBooking.apartmentTypeName || confirmedBooking.apartmentCode
    }</p>`,
  });

  db.prepare(
    `INSERT INTO notifications (id, user_id, audience, channel, event_type, title, body, email_to, email_status)
     VALUES (?, ?, 'customer', 'email', 'booking_confirmed', ?, ?, ?, ?)`
  ).run(
    crypto.randomUUID(),
    input.userId,
    `Booking Confirmed: ${confirmedBooking.bookingReference}`,
    `Payment verified (${receiptNumber}) for ${formatInrExact(confirmedBooking.bookingAmountInr)}. Receipt ready in dashboard.`,
    confirmedBooking.applicantEmail,
    receiptMail.status
  );

  db.prepare(
    `INSERT INTO notifications (id, user_id, audience, channel, event_type, title, body, email_to, email_status)
     VALUES (?, NULL, 'admin', 'email', 'admin_payment_verified', ?, ?, ?, 'demo_captured')`
  ).run(
    crypto.randomUUID(),
    `Payment Verified: ${receiptNumber}`,
    `${confirmedBooking.applicantName} completed ${formatInrExact(
      confirmedBooking.bookingAmountInr
    )} (${isDemo ? "Demo Gateway" : "Razorpay"}) for ${confirmedBooking.bookingReference}.`,
    project.contactEmail
  );

  return { booking: confirmedBooking, payment: updatedPayment };
}

export async function recordFailedPaymentAttempt(input: {
  userId: string;
  orderId: string;
  reason: string;
}) {
  const db = getSqliteDb();
  const paymentRow = db
    .prepare("SELECT * FROM payments WHERE razorpay_order_id = ?")
    .get(input.orderId);
  if (!paymentRow || String(paymentRow.user_id) !== input.userId) {
    throw new Error("Payment record not found.");
  }

  db.prepare(
    `UPDATE payments
     SET status = 'failed', raw_payload_json = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(JSON.stringify({ reason: input.reason }), String(paymentRow.id));

  db.prepare(
    `UPDATE bookings
     SET status = 'failed', updated_at = datetime('now')
     WHERE id = ? AND status IN ('pending_payment', 'payment_verification_pending')`
  ).run(String(paymentRow.booking_id));

  return getBookingByIdForUser(String(paymentRow.booking_id), input.userId, false);
}

export async function cancelBookingAndMaybeRequestRefund(input: {
  bookingId: string;
  userId: string;
  reason: string;
}): Promise<{ booking: BookingRecord; refund?: RefundRecord }> {
  const booking = getBookingByIdForUser(input.bookingId, input.userId, false);
  if (!booking) throw new Error("Booking not found.");

  const db = getSqliteDb();
  const paidRow = db
    .prepare("SELECT * FROM payments WHERE booking_id = ? AND status = 'verified' LIMIT 1")
    .get(booking.id);

  let nextStatus: BookingStatus = "cancelled";
  let refundRecord: RefundRecord | undefined;

  db.exec("BEGIN IMMEDIATE TRANSACTION");
  try {
    if (paidRow) {
      nextStatus = "refund_requested";
      const refundId = crypto.randomUUID();
      db.prepare(
        `INSERT INTO refunds (id, payment_id, booking_id, user_id, amount_inr, reason, status)
         VALUES (?, ?, ?, ?, ?, ?, 'requested')`
      ).run(
        refundId,
        String(paidRow.id),
        booking.id,
        input.userId,
        Number(paidRow.amount_inr),
        input.reason
      );
      refundRecord = mapRefundRow(
        db.prepare("SELECT * FROM refunds WHERE id = ?").get(refundId)!
      );
    }

    db.prepare(
      `UPDATE bookings SET status = ?, notes = COALESCE(notes || ' | ', '') || ?, updated_at = datetime('now') WHERE id = ?`
    ).run(nextStatus, `Customer request: ${input.reason}`, booking.id);

    if (booking.apartmentUnitId && nextStatus === "cancelled") {
      db.prepare(
        `UPDATE apartment_units SET status = 'available', locked_by_user_id = NULL, locked_until = NULL WHERE id = ?`
      ).run(booking.apartmentUnitId);
    }

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  if (refundRecord) {
    db.prepare(
      `INSERT INTO notifications (id, user_id, audience, channel, event_type, title, body, email_to, email_status)
       VALUES (?, ?, 'customer', 'email', 'refund_requested', ?, ?, ?, 'demo_captured')`
    ).run(
      crypto.randomUUID(),
      input.userId,
      `Refund Requested • ${booking.bookingReference}`,
      `Your cancellation and refund request for ${formatInrExact(refundRecord.amountInr)} has been logged for review.`,
      booking.applicantEmail
    );
  }

  return {
    booking: getBookingByIdForUser(booking.id, input.userId, false)!,
    refund: refundRecord,
  };
}

export async function processRazorpayWebhookPayload(input: {
  eventId: string;
  event: string;
  orderId?: string;
  paymentId?: string;
  method?: string;
}) {
  const db = getSqliteDb();

  // Duplicate webhook idempotency check
  const alreadyProcessed = db
    .prepare("SELECT id FROM payments WHERE webhook_event_id = ?")
    .get(input.eventId);
  if (alreadyProcessed) {
    return { duplicate: true };
  }

  if (!input.orderId) return { ignored: true };
  const paymentRow = db
    .prepare("SELECT * FROM payments WHERE razorpay_order_id = ?")
    .get(input.orderId);
  if (!paymentRow) return { ignored: true };

  if (input.event === "payment.captured" && String(paymentRow.status) !== "verified") {
    const receipt = generateReceiptNumber();
    db.prepare(
      `UPDATE payments
       SET razorpay_payment_id = COALESCE(razorpay_payment_id, ?),
           method = COALESCE(method, ?),
           status = 'verified',
           receipt_number = COALESCE(receipt_number, ?),
           webhook_event_id = ?,
           verified_at = datetime('now'),
           updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      input.paymentId || `pay_wh_${crypto.randomBytes(6).toString("hex")}`,
      input.method || "webhook",
      receipt,
      input.eventId,
      String(paymentRow.id)
    );

    db.prepare(
      `UPDATE bookings SET status = 'confirmed', expires_at = NULL, updated_at = datetime('now') WHERE id = ?`
    ).run(String(paymentRow.booking_id));
  } else if (input.event === "payment.failed") {
    db.prepare(
      `UPDATE payments SET status = 'failed', webhook_event_id = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(input.eventId, String(paymentRow.id));
    db.prepare(
      `UPDATE bookings SET status = 'failed', updated_at = datetime('now') WHERE id = ?`
    ).run(String(paymentRow.booking_id));
  }

  return { processed: true };
}

export function getBookingReceiptBundle(bookingId: string): {
  booking: BookingRecord;
  payment: PaymentRecord | null;
  apartmentType: ApartmentType | null;
  unit: ApartmentUnit | null;
} | null {
  const db = getSqliteDb();
  const bRow = db
    .prepare(
      `SELECT b.*, at.name AS apt_name, at.code AS apt_code, au.unit_code
       FROM bookings b
       LEFT JOIN apartment_types at ON at.id = b.apartment_type_id
       LEFT JOIN apartment_units au ON au.id = b.apartment_unit_id
       WHERE b.id = ?`
    )
    .get(bookingId);
  if (!bRow) return null;

  const pRow = db
    .prepare(
      `SELECT * FROM payments WHERE booking_id = ? ORDER BY CASE WHEN status = 'verified' THEN 0 ELSE 1 END, created_at DESC LIMIT 1`
    )
    .get(bookingId);
  const atRow = db
    .prepare(`SELECT * FROM apartment_types WHERE id = ?`)
    .get(String(bRow.apartment_type_id));
  const uRow = bRow.apartment_unit_id
    ? db
        .prepare(`SELECT * FROM apartment_units WHERE id = ?`)
        .get(String(bRow.apartment_unit_id))
    : undefined;

  return {
    booking: mapBookingRow(bRow),
    payment: pRow ? mapPaymentRow(pRow) : null,
    apartmentType: atRow ? mapApartmentTypeRow(atRow) : null,
    unit: uRow ? mapUnitRow(uRow) : null,
  };
}
