import React from "react";
import { getAuthenticatedProfile } from "@/lib/auth/session";
import {
  getApartmentTypesCatalog,
  getApartmentUnits,
  getLocalProfileByIdSync,
  getProjectConfig,
} from "@/lib/db/repository";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ResidencesDirectoryClient } from "@/components/residences/ResidencesDirectoryClient";

export const dynamic = "force-dynamic";

export default async function ResidencesPage() {
  const [project, apartmentTypes, units, user] = await Promise.all([
    getProjectConfig(),
    getApartmentTypesCatalog(),
    getApartmentUnits(),
    getAuthenticatedProfile(getLocalProfileByIdSync),
  ]);

  return (
    <div className="min-h-screen">
      <Navbar project={project} user={user} />
      <main className="mx-auto max-w-7xl px-4 pb-16 pt-28 md:px-8">
        <div className="mb-8 space-y-2">
          <div className="text-xs font-semibold tracking-[0.22em] text-[#d9b97c] uppercase">
            Residences &amp; Engineering Blueprints
          </div>
          <h1 className="font-display text-4xl font-semibold text-[#f4efe6] md:text-5xl">
            Apartments, Duplex Villas &amp; CAD Drawings
          </h1>
          <p className="max-w-2xl text-sm text-[#f4efe6]/72">
            Compare sky tower suites (1 BHK–4 BHK) and Two-Floor Villas &amp; Mansions with extra duplex upgrades, inspect scaled architectural engineering drawings, and check live unit availability.
          </p>
        </div>

        <ResidencesDirectoryClient
          project={project}
          apartmentTypes={apartmentTypes}
          units={units}
        />
      </main>
      <Footer project={project} />
    </div>
  );
}
