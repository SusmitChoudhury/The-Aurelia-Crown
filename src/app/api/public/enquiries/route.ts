import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedProfile } from "@/lib/auth/session";
import {
  createEnquiryRecord,
  getLocalProfileByIdSync,
} from "@/lib/db/repository";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fullName, email, phone, preferredChannel, message, apartmentTypeId, sourcePage } =
      body ?? {};

    if (!fullName || !email || !phone) {
      return NextResponse.json(
        { error: "Full name, email, and phone number are required." },
        { status: 400 }
      );
    }

    const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
    const enquiry = await createEnquiryRecord({
      userId: user?.id ?? null,
      apartmentTypeId: apartmentTypeId || null,
      fullName: String(fullName),
      email: String(email),
      phone: String(phone),
      preferredChannel:
        preferredChannel === "phone" || preferredChannel === "email"
          ? preferredChannel
          : "whatsapp",
      message: message ? String(message) : undefined,
      sourcePage: sourcePage ? String(sourcePage) : "website",
    });

    return NextResponse.json({ enquiry }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit enquiry." },
      { status: 500 }
    );
  }
}
