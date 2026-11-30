import { NextRequest, NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/payments/razorpay";
import { processRazorpayWebhookPayload } from "@/lib/db/repository";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const sig = req.headers.get("x-razorpay-signature");
    const allowDemo = process.env.NEXT_PUBLIC_DEMO_PAYMENT_MODE !== "false";

    if (!verifyRazorpayWebhookSignature(rawBody, sig, allowDemo)) {
      return NextResponse.json(
        { error: "Invalid Razorpay webhook signature." },
        { status: 401 }
      );
    }

    const parsed = JSON.parse(rawBody);
    const eventId =
      req.headers.get("x-razorpay-event-id") ||
      parsed.id ||
      `${parsed.event}-${parsed.payload?.payment?.entity?.id || Date.now()}`;

    const paymentEntity = parsed.payload?.payment?.entity;
    const result = await processRazorpayWebhookPayload({
      eventId: String(eventId),
      event: String(parsed.event),
      orderId: paymentEntity?.order_id,
      paymentId: paymentEntity?.id,
      method: paymentEntity?.method,
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Webhook processing error." },
      { status: 400 }
    );
  }
}
