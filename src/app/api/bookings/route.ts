import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedProfile } from "@/lib/auth/session";
import {
  createPreBookingWithLock,
  getBookingsForCustomer,
  getLocalProfileByIdSync,
} from "@/lib/db/repository";

export async function GET() {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const bookings = getBookingsForCustomer(user.id);
  return NextResponse.json({ bookings });
}

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  if (!user) {
    return NextResponse.json({ error: "Please log in to reserve an apartment." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      apartmentTypeId,
      apartmentUnitId,
      applicantName,
      applicantEmail,
      applicantPhone,
      coApplicantName,
      address,
      notes,
      termsAccepted,
    } = body ?? {};

    if (!apartmentTypeId || !applicantName || !applicantEmail || !applicantPhone) {
      return NextResponse.json(
        { error: "Apartment category and complete applicant contact details are required." },
        { status: 400 }
      );
    }

    const booking = await createPreBookingWithLock({
      userId: user.id,
      apartmentTypeId: String(apartmentTypeId),
      apartmentUnitId: apartmentUnitId ? String(apartmentUnitId) : null,
      applicantName: String(applicantName),
      applicantEmail: String(applicantEmail),
      applicantPhone: String(applicantPhone),
      coApplicantName: coApplicantName ? String(coApplicantName) : undefined,
      address: address ? String(address) : undefined,
      notes: notes ? String(notes) : undefined,
      termsAccepted: Boolean(termsAccepted),
    });

    return NextResponse.json({ booking }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Pre-booking creation failed.";
    return NextResponse.json(
      { error: message },
      { status: message.includes("Duplicate") || message.includes("held") ? 409 : 400 }
    );
  }
}
