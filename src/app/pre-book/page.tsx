import React from "react";
import { getAuthenticatedProfile } from "@/lib/auth/session";
import {
  getApartmentTypesCatalog,
  getApartmentUnits,
  getBookingByIdForUser,
  getLocalProfileByIdSync,
  getProjectConfig,
} from "@/lib/db/repository";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PreBookingFlow } from "@/components/booking/PreBookingFlow";

export const dynamic = "force-dynamic";

export default async function PreBookPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; unitId?: string; bookingId?: string }>;
}) {
  const sp = await searchParams;
  const [project, apartmentTypes, units, user] = await Promise.all([
    getProjectConfig(),
    getApartmentTypesCatalog(),
    getApartmentUnits(),
    getAuthenticatedProfile(getLocalProfileByIdSync),
  ]);

  const initialBooking =
    sp.bookingId && user
      ? getBookingByIdForUser(sp.bookingId, user.id, false)
      : null;

  return (
    <div className="min-h-screen">
      <Navbar project={project} user={user} />
      <main className="mx-auto max-w-7xl px-4 pb-16 pt-28 md:px-8">
        <div className="mb-8 space-y-2">
          <div className="text-xs font-semibold tracking-[0.22em] text-[#d9b97c] uppercase">
            Online Residence Reservation
          </div>
          <h1 className="font-display text-4xl font-semibold text-[#f4efe6] md:text-5xl">
            Pre-Booking &amp; Priority Allocation
          </h1>
          <p className="max-w-2xl text-sm text-[#f4efe6]/70">
            Select your floor residence or configuration with transactional inventory locking and server-verified online settlement.
          </p>
        </div>

        <PreBookingFlow
          project={project}
          apartmentTypes={apartmentTypes}
          units={units}
          initialUser={user}
          initialTypeCode={sp.type}
          initialUnitId={sp.unitId}
          initialBooking={initialBooking}
        />
      </main>
      <Footer project={project} />
    </div>
  );
}
