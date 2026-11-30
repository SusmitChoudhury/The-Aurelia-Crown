import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedProfile, hasAdminRole } from "@/lib/auth/session";
import {
  adminUpsertAmenity,
  getAmenitiesList,
  getLocalProfileByIdSync,
} from "@/lib/db/repository";

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  if (!user || !hasAdminRole(user)) {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }
  try {
    const body = await req.json();
    adminUpsertAmenity(user.id, body);
    const amenities = await getAmenitiesList();
    return NextResponse.json({ amenities }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Amenity save failed." },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  return POST(req);
}
