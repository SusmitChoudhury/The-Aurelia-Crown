import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedProfile, hasAdminRole } from "@/lib/auth/session";
import {
  adminUpsertApartmentUnit,
  getLocalProfileByIdSync,
} from "@/lib/db/repository";

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  if (!user || !hasAdminRole(user)) {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }
  try {
    const body = await req.json();
    const unit = adminUpsertApartmentUnit(user.id, body);
    return NextResponse.json({ unit }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unit creation failed." },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  if (!user || !hasAdminRole(user)) {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }
  try {
    const body = await req.json();
    const unit = adminUpsertApartmentUnit(user.id, body);
    return NextResponse.json({ unit });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unit update failed." },
      { status: 400 }
    );
  }
}
