import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedProfile } from "@/lib/auth/session";
import {
  createSiteVisitRequest,
  getLocalProfileByIdSync,
} from "@/lib/db/repository";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      fullName,
      email,
      phone,
      preferredDate,
      preferredSlot,
      visitorsCount,
      apartmentTypeId,
      notes,
    } = body ?? {};

    if (!fullName || !email || !phone || !preferredDate || !preferredSlot) {
      return NextResponse.json(
        { error: "Name, email, phone, date, and preferred time slot are required." },
        { status: 400 }
      );
    }

    const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
    const visit = await createSiteVisitRequest({
      userId: user?.id ?? null,
      apartmentTypeId: apartmentTypeId || null,
      fullName: String(fullName),
      email: String(email),
      phone: String(phone),
      preferredDate: String(preferredDate),
      preferredSlot: String(preferredSlot),
      visitorsCount: Number(visitorsCount || 2),
      notes: notes ? String(notes) : undefined,
    });

    return NextResponse.json({ siteVisit: visit }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to schedule site visit." },
      { status: 500 }
    );
  }
}
