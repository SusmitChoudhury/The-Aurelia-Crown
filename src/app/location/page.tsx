import React from "react";
import { getAuthenticatedProfile } from "@/lib/auth/session";
import {
  getApartmentTypesCatalog,
  getLocalProfileByIdSync,
  getProjectConfig,
} from "@/lib/db/repository";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { LocationPageClient } from "@/components/location/LocationPageClient";

export const dynamic = "force-dynamic";

export default async function LocationPage() {
  const [project, apartmentTypes, user] = await Promise.all([
    getProjectConfig(),
    getApartmentTypesCatalog(),
    getAuthenticatedProfile(getLocalProfileByIdSync),
  ]);

  return (
    <div className="min-h-screen">
      <Navbar project={project} user={user} />
      <main className="mx-auto max-w-7xl px-4 pb-16 pt-28 md:px-8">
        <div className="mb-8 space-y-2">
          <div className="text-xs font-semibold tracking-[0.22em] text-[#d9b97c] uppercase">
            Project Address &amp; Private Site Visit
          </div>
          <h1 className="font-display text-4xl font-semibold text-[#f4efe6] md:text-5xl">
            Location, Connectivity &amp; Sales Gallery
          </h1>
          <p className="max-w-2xl text-sm text-[#f4efe6]/72">
            Inspect the site gallery address, express transit access, and request a scheduled viewing or private brochure dossier.
          </p>
        </div>

        <LocationPageClient project={project} apartmentTypes={apartmentTypes} />
      </main>
      <Footer project={project} />
    </div>
  );
}
