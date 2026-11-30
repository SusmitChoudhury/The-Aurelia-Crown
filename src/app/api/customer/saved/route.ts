import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedProfile } from "@/lib/auth/session";
import {
  getLocalProfileByIdSync,
  toggleSavedApartment,
} from "@/lib/db/repository";

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  try {
    const { apartmentTypeId, apartmentUnitId, notes } = await req.json();
    if (!apartmentTypeId) {
      return NextResponse.json({ error: "apartmentTypeId is required." }, { status: 400 });
    }
    const result = toggleSavedApartment({
      userId: user.id,
      apartmentTypeId: String(apartmentTypeId),
      apartmentUnitId: apartmentUnitId ? String(apartmentUnitId) : null,
      notes: notes ? String(notes) : null,
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save residence." },
      { status: 400 }
    );
  }
}
