import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedProfile, hasAdminRole } from "@/lib/auth/session";
import {
  adminUpdateApartmentType,
  getApartmentTypesCatalog,
  getLocalProfileByIdSync,
} from "@/lib/db/repository";

export async function PATCH(req: NextRequest) {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  if (!user || !hasAdminRole(user)) {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }
  try {
    const body = await req.json();
    const { id, ...patch } = body ?? {};
    if (!id) {
      return NextResponse.json({ error: "Apartment type id required." }, { status: 400 });
    }
    await adminUpdateApartmentType(user.id, String(id), patch);
    const apartmentTypes = await getApartmentTypesCatalog({ includeInactive: true });
    return NextResponse.json({ apartmentTypes });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Update failed." },
      { status: 400 }
    );
  }
}
