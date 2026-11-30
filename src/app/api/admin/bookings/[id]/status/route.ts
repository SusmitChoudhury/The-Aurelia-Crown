import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedProfile, hasAdminRole } from "@/lib/auth/session";
import {
  adminUpdateBookingStatus,
  getLocalProfileByIdSync,
} from "@/lib/db/repository";
import type { BookingStatus } from "@/types/domain";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  if (!user || !hasAdminRole(user)) {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const { status } = await req.json();
    if (!status) {
      return NextResponse.json({ error: "status is required." }, { status: 400 });
    }
    adminUpdateBookingStatus(user.id, id, String(status) as BookingStatus);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Status update rejected." },
      { status: 400 }
    );
  }
}
