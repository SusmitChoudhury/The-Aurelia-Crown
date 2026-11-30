import crypto from "node:crypto";

const DEMO_RAZORPAY_SECRET =
  process.env.APP_SESSION_SECRET ||
  "edgelab-razorpay-demo-hmac-secret-never-use-for-live";

export interface CreateGatewayOrderInput {
  amountInr: number;
  bookingReference: string;
  bookingId: string;
  isLiveEnabled: boolean;
}

export interface GatewayOrderOutput {
  provider: "razorpay" | "razorpay_demo";
  orderId: string;
  amountPaise: number;
  currency: "INR";
  keyId: string | null;
  isDemo: boolean;
}

export function isLiveRazorpayConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
  );
}

/**
 * Creates a server-side Razorpay Order (when live keys + admin toggle are BOTH enabled)
 * OR a server-side Demo Payment Order when credentials are unavailable or live mode is disabled.
 */
export async function createServerPaymentOrder(
  input: CreateGatewayOrderInput
): Promise<GatewayOrderOutput> {
  const amountPaise = Math.round(input.amountInr * 100);
  const canUseLive = input.isLiveEnabled && isLiveRazorpayConfigured();

  if (canUseLive) {
    const authToken = Buffer.from(
      `${process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!}:${process.env.RAZORPAY_KEY_SECRET!}`
    ).toString("base64");

    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: input.bookingReference,
        notes: {
          booking_id: input.bookingId,
          booking_reference: input.bookingReference,
        },
      }),
    });

    const order = (await response.json()) as {
      id?: string;
      amount?: number;
      error?: { description?: string };
    };
    if (!response.ok || !order.id) {
      throw new Error(order.error?.description || "Razorpay order creation failed.");
    }

    return {
      provider: "razorpay",
      orderId: order.id,
      amountPaise: Number(order.amount ?? amountPaise),
      currency: "INR",
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
      isDemo: false,
    };
  }

  return {
    provider: "razorpay_demo",
    orderId: `order_demo_${crypto.randomBytes(8).toString("hex")}`,
    amountPaise,
    currency: "INR",
    keyId: null,
    isDemo: true,
  };
}

/**
 * Generates an HMAC-SHA256 signature for Razorpay checkout verification.
 * Used exclusively on the server during Demo Authorize simulation or verification checks.
 */
export function computeOrderPaymentSignature(
  orderId: string,
  paymentId: string,
  isDemo: boolean
): string {
  const secret = isDemo
    ? DEMO_RAZORPAY_SECRET
    : process.env.RAZORPAY_KEY_SECRET || "";
  if (!secret) {
    throw new Error("Razorpay verification secret unavailable.");
  }
  return crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
}

export function verifyRazorpayCheckoutSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
  isDemo: boolean;
}): boolean {
  const expected = computeOrderPaymentSignature(
    params.orderId,
    params.paymentId,
    params.isDemo
  );
  const a = Buffer.from(params.signature || "");
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  headerSignature: string | null,
  isDemoFallback = false
): boolean {
  if (!headerSignature) return false;
  const secret =
    process.env.RAZORPAY_WEBHOOK_SECRET ||
    (isDemoFallback ? DEMO_RAZORPAY_SECRET : "");
  if (!secret) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");
  const a = Buffer.from(headerSignature);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
