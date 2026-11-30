import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedProfile } from "@/lib/auth/session";
import {
  getLocalProfileByIdSync,
  updateCustomerProfileRecord,
} from "@/lib/db/repository";

export async function GET() {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  return NextResponse.json({ user });
}

export async function PATCH(req: NextRequest) {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const updated = await updateCustomerProfileRecord(user.id, {
      fullName: body.fullName,
      phone: body.phone,
      city: body.city,
      address: body.address,
      panMasked: body.panMasked,
    });
    return NextResponse.json({ user: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Profile update failed." },
      { status: 400 }
    );
  }
}
