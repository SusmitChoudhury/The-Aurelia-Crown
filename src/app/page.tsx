import React from "react";
import { getAuthenticatedProfile } from "@/lib/auth/session";
import {
  getAmenitiesList,
  getApartmentTypesCatalog,
  getApartmentUnits,
  getGalleryImagesList,
  getLocalProfileByIdSync,
  getProjectConfig,
} from "@/lib/db/repository";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { LandingExperience } from "@/components/home/LandingExperience";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [project, apartmentTypes, units, amenities, gallery, user] =
    await Promise.all([
      getProjectConfig(),
      getApartmentTypesCatalog(),
      getApartmentUnits(),
      getAmenitiesList(),
      getGalleryImagesList(),
      getAuthenticatedProfile(getLocalProfileByIdSync),
    ]);

  return (
    <div className="min-h-screen">
      <Navbar project={project} user={user} />
      <main>
        <LandingExperience
          project={project}
          apartmentTypes={apartmentTypes}
          units={units}
          amenities={amenities}
          gallery={gallery}
          user={user}
        />
      </main>
      <Footer project={project} />
    </div>
  );
}
