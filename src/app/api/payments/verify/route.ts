import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedProfile } from "@/lib/auth/session";
import {
  getLocalProfileByIdSync,
  verifyAndConfirmBookingPayment,
} from "@/lib/db/repository";

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  try {
    const { orderId, paymentId, signature, method } = await req.json();
    if (!orderId || !paymentId || !signature) {
      return NextResponse.json(
        { error: "Missing orderId, paymentId, or Razorpay signature." },
        { status: 400 }
      );
    }

    const settled = await verifyAndConfirmBookingPayment({
      userId: user.id,
      orderId: String(orderId),
      paymentId: String(paymentId),
      signature: String(signature),
      method: method ? String(method) : undefined,
    });

    return NextResponse.json({ ok: true, ...settled });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Payment verification rejected." },
      { status: 400 }
    );
  }
}
