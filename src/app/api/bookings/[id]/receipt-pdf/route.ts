import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedProfile, hasAdminRole } from "@/lib/auth/session";
import {
  getBookingReceiptBundle,
  getLocalProfileByIdSync,
  getProjectConfig,
} from "@/lib/db/repository";
import { buildBookingInvoiceTermsPdf } from "@/lib/pdf/pdf-generator";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const bundle = getBookingReceiptBundle(id);
  if (!bundle) {
    return NextResponse.json({ error: "Booking receipt not found." }, { status: 404 });
  }

  if (bundle.booking.userId !== user.id && !hasAdminRole(user)) {
    return NextResponse.json({ error: "Access denied for this receipt." }, { status: 403 });
  }

  const project = await getProjectConfig();
  const pdfBuffer = buildBookingInvoiceTermsPdf({
    booking: bundle.booking,
    payment: bundle.payment,
    project,
    apartmentType: bundle.apartmentType,
    unit: bundle.unit,
  });

  return new NextResponse(new Uint8Array(pdfBuffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Invoice-Terms-${bundle.booking.bookingReference}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
