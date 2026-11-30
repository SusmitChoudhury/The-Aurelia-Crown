import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedProfile } from "@/lib/auth/session";
import {
  getLocalProfileByIdSync,
  recordFailedPaymentAttempt,
  verifyAndConfirmBookingPayment,
} from "@/lib/db/repository";
import { computeOrderPaymentSignature } from "@/lib/payments/razorpay";
import { getSqliteDb } from "@/lib/db/sqlite-engine";

/**
 * DEMO PAYMENT AUTHORIZATION SIMULATOR:
 * Used ONLY when the payment order was created in server-enforced Demo Mode (`is_demo = 1`).
 * Issues a signed server-side demo token (success or simulated failure), then runs the EXACT
 * cryptographic HMAC-SHA256 signature verification path before marking a booking confirmed.
 */
export async function POST(req: NextRequest) {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const { orderId, outcome, method, failureReason } = await req.json();
    if (!orderId) {
      return NextResponse.json({ error: "orderId is required." }, { status: 400 });
    }

    const db = getSqliteDb();
    const orderRow = db
      .prepare("SELECT * FROM payments WHERE razorpay_order_id = ?")
      .get(String(orderId));
    if (!orderRow || String(orderRow.user_id) !== user.id) {
      return NextResponse.json({ error: "Payment order not found." }, { status: 404 });
    }
    if (!Boolean(orderRow.is_demo)) {
      return NextResponse.json(
        { error: "Demo authorization endpoint cannot be used on live Razorpay orders." },
        { status: 403 }
      );
    }

    if (outcome === "fail") {
      const booking = await recordFailedPaymentAttempt({
        userId: user.id,
        orderId: String(orderId),
        reason: String(failureReason || "Customer simulated declined payment in Demo Gateway"),
      });
      return NextResponse.json({
        ok: false,
        status: "failed",
        booking,
        error: "Demo payment failed cleanly and logged to transaction history.",
      });
    }

    const demoPaymentId = `pay_demo_${crypto.randomBytes(8).toString("hex")}`;
    const signature = computeOrderPaymentSignature(
      String(orderId),
      demoPaymentId,
      true
    );

    const settled = await verifyAndConfirmBookingPayment({
      userId: user.id,
      orderId: String(orderId),
      paymentId: demoPaymentId,
      signature,
      method: String(method || "demo_upi"),
    });

    return NextResponse.json({
      ok: true,
      status: "verified",
      ...settled,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Demo payment authorization failed." },
      { status: 400 }
    );
  }
}
