import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedProfile } from "@/lib/auth/session";
import {
  cancelBookingAndMaybeRequestRefund,
  getLocalProfileByIdSync,
} from "@/lib/db/repository";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const body = await req.json().catch(() => ({}));
    const reason = String(body.reason || "Customer requested cancellation");
    const result = await cancelBookingAndMaybeRequestRefund({
      bookingId: id,
      userId: user.id,
      reason,
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Cancellation failed." },
      { status: 400 }
    );
  }
}
