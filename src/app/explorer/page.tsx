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
import { ApartmentExplorerSuite } from "@/components/explorer/ApartmentExplorerSuite";

export const dynamic = "force-dynamic";

export default async function ExplorerPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; floor?: string; room?: string }>;
}) {
  const sp = await searchParams;
  const [project, apartmentTypes, units, user] = await Promise.all([
    getProjectConfig(),
    getApartmentTypesCatalog(),
    getApartmentUnits(),
    getAuthenticatedProfile(getLocalProfileByIdSync),
  ]);

  const parsedFloor = sp.floor ? Math.min(24, Math.max(1, Number(sp.floor) || 14)) : 14;

  return (
    <div className="min-h-screen">
      <Navbar project={project} user={user} />
      <main className="mx-auto max-w-7xl px-4 pb-16 pt-28 md:px-8">
        <div className="mb-8 space-y-2">
          <div className="text-xs font-semibold tracking-[0.22em] text-[#d9b97c] uppercase">
            Real-Time WebGL Residence Explorer
          </div>
          <h1 className="font-display text-4xl font-semibold text-[#f4efe6] md:text-5xl">
            3D Tower, Floor Cutaway &amp; Interior Walkthrough
          </h1>
          <p className="max-w-2xl text-sm text-[#f4efe6]/72">
            Switch between the 24-story tower exterior and bright warm cutaway models across 1 BHK, 2 BHK, 3 BHK, and 4 BHK estates, click any room to walk inside, and reserve online.
          </p>
        </div>

        <ApartmentExplorerSuite
          apartmentTypes={apartmentTypes}
          units={units}
          user={user}
          initialCode={sp.type || "2BHK"}
          initialFloor={parsedFloor}
          initialRoomKey={sp.room || null}
        />
      </main>
      <Footer project={project} />
    </div>
  );
}
