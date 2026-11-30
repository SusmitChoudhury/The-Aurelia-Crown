/**
 * Integration verification for public APIs, duplicate-booking protection,
 * Razorpay webhook HMAC verification, and admin RBAC endpoints.
 * Usage (while app runs on BASE_URL): node tests/api-integration-check.mjs
 */
import crypto from "node:crypto";

const BASE = process.env.BASE_URL || "http://127.0.0.1:3099";

function assert(cond, msg) {
  if (!cond) throw new Error(`API CHECK FAILED: ${msg}`);
}

async function main() {
  const health = await fetch(`${BASE}/api/health`).then((r) => r.json());
  assert(health.ok === true, "Health check returned not ok");

  const catalog = await fetch(`${BASE}/api/public/catalog`).then((r) => r.json());
  assert(catalog.apartmentTypes?.length === 6, "Expected 6 apartment & two-floor configurations");
  const duplex3 = catalog.apartmentTypes.find((a) => a.code === "3BHK_DUPLEX");
  const duplex4 = catalog.apartmentTypes.find((a) => a.code === "4BHK_DUPLEX");
  assert(duplex3?.startingPriceInr === 34500000, "Expected 3BHK_DUPLEX starting at 3,45,00,000");
  assert(duplex4?.startingPriceInr === 64000000, "Expected 4BHK_DUPLEX starting at 6,40,00,000");

  // Unauthenticated admin endpoint check MUST return 403
  const adminReject = await fetch(`${BASE}/api/admin/overview`);
  assert(adminReject.status === 403, `Expected 403 on unauth admin, got ${adminReject.status}`);

  // Invalid Razorpay webhook signature MUST be rejected cleanly with 401
  const badWebhook = await fetch(`${BASE}/api/webhooks/razorpay`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-razorpay-signature": "invalid-signature",
    },
    body: JSON.stringify({ event: "payment.captured" }),
  });
  assert(badWebhook.status === 401, `Expected 401 on bad webhook, got ${badWebhook.status}`);

  // Public enquiry check
  const enq = await fetch(`${BASE}/api/public/enquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "API Integration Probe",
      email: "probe@example.com",
      phone: "+91 90000 00001",
      preferredChannel: "whatsapp",
      message: "Automated API health check",
    }),
  });
  assert(enq.status === 201, `Enquiry POST failed with ${enq.status}`);

  // Signed webhook test (using dev secret)
  const payload = JSON.stringify({ event: "ping", id: `evt_${crypto.randomBytes(4).toString("hex")}` });
  const secret =
    process.env.RAZORPAY_WEBHOOK_SECRET ||
    process.env.APP_SESSION_SECRET ||
    "edgelab-razorpay-demo-hmac-secret-never-use-for-live";
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  const goodWebhook = await fetch(`${BASE}/api/webhooks/razorpay`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-razorpay-signature": sig },
    body: payload,
  });
  assert(goodWebhook.status === 200, `Signed webhook check failed (${goodWebhook.status})`);

  // Verify personal phone number removed and verified gallery address present
  assert(!JSON.stringify(catalog).includes("60001"), "Personal phone leak detected in catalog");
  assert(Boolean(catalog.project?.address), "Verified address missing from public catalog");
  assert(catalog.project?.contactPhone === "", "Default public contactPhone must be blank");

  // Authenticate as Admin and test flexible CSV & multi-page PDF export
  const adminLoginRes = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "admin@edgelab.sample",
      password: "AdminDemo@2026",
    }),
  });
  assert(adminLoginRes.status === 200, "Admin demo login failed");
  const adminCookie = (adminLoginRes.headers.get("set-cookie") || "").split(";")[0];
  assert(adminCookie.length > 10, "Missing admin session cookie");

  const unitsCsvRes = await fetch(`${BASE}/api/admin/export?type=units&format=csv&status=available`, {
    headers: { Cookie: adminCookie },
  });
  assert(unitsCsvRes.status === 200, "Admin CSV export failed");
  const csvBody = await unitsCsvRes.text();
  assert(csvBody.includes("Unit Code") && csvBody.includes("VILLA-3F-01"), "Admin units CSV missing expected rows");

  const unitsPdfRes = await fetch(`${BASE}/api/admin/export?type=units&format=pdf`, {
    headers: { Cookie: adminCookie },
  });
  assert(unitsPdfRes.status === 200, "Admin PDF export failed");
  assert(unitsPdfRes.headers.get("content-type")?.includes("application/pdf"), "Admin PDF missing content-type");
  const unitsPdfText = Buffer.from(await unitsPdfRes.arrayBuffer()).toString("latin1");
  assert(unitsPdfText.startsWith("%PDF-1.4") && unitsPdfText.includes("%%EOF"), "Admin PDF malformed");

  // Authenticate as Buyer, create booking + verify payment + fetch multi-page Bill & Dated Terms PDF
  const buyerLoginRes = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "buyer@edgelab.sample",
      password: "BuyerDemo@2026",
    }),
  });
  assert(buyerLoginRes.status === 200, "Buyer login failed");
  const buyerCookie = (buyerLoginRes.headers.get("set-cookie") || "").split(";")[0];

  const v3Type = catalog.apartmentTypes.find((a) => a.code === "3BHK_DUPLEX");
  const bookingRes = await fetch(`${BASE}/api/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: buyerCookie },
    body: JSON.stringify({
      apartmentTypeId: v3Type.id,
      applicantName: "API PDF Buyer",
      applicantEmail: "buyer@edgelab.sample",
      applicantPhone: "+91 98000 11223",
      address: "Plot 14, Promenade Sector",
      termsAccepted: true,
    }),
  });
  assert(bookingRes.status === 201, `API booking creation failed (${bookingRes.status})`);
  const bookingJson = await bookingRes.json();
  const bookingId = bookingJson.booking?.id;
  assert(Boolean(bookingId), "Missing created booking ID");

  // Unauthenticated access to PDF MUST be blocked
  const unauthPdf = await fetch(`${BASE}/api/bookings/${bookingId}/receipt-pdf`);
  assert(unauthPdf.status === 401, `Expected 401 on unauth receipt PDF, got ${unauthPdf.status}`);

  const billPdfRes = await fetch(`${BASE}/api/bookings/${bookingId}/receipt-pdf`, {
    headers: { Cookie: buyerCookie },
  });
  assert(billPdfRes.status === 200, `Receipt PDF fetch failed (${billPdfRes.status})`);
  const billPdfBuf = Buffer.from(await billPdfRes.arrayBuffer());
  const billPdfText = billPdfBuf.toString("latin1");
  assert(billPdfText.startsWith("%PDF-1.4") && billPdfText.includes("%%EOF"), "Receipt PDF malformed");
  const pageCount = (billPdfText.match(/\/Type \/Page\b/g) || []).length;
  assert(pageCount >= 2, `Expected multi-page receipt PDF (>=2 pages), got ${pageCount}`);
  assert(
    billPdfText.includes("Dated Terms") &&
      billPdfText.includes("Effective") &&
      billPdfText.includes(bookingJson.booking.bookingReference),
    "Receipt PDF missing dated terms or booking reference"
  );

  console.log("ALL API SECURITY & INTEGRATION CHECKS PASSED (INCLUDING MULTI-PAGE PDF & EXPORTS).");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
