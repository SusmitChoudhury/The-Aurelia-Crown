import React from "react";
import { getAuthenticatedProfile } from "@/lib/auth/session";
import {
  getAmenitiesList,
  getLocalProfileByIdSync,
  getProjectConfig,
} from "@/lib/db/repository";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AmenitiesPageClient } from "@/components/amenities/AmenitiesPageClient";

export const dynamic = "force-dynamic";

export default async function AmenitiesPage() {
  const [project, amenities, user] = await Promise.all([
    getProjectConfig(),
    getAmenitiesList(),
    getAuthenticatedProfile(getLocalProfileByIdSync),
  ]);

  return (
    <div className="min-h-screen">
      <Navbar project={project} user={user} />
      <main className="mx-auto max-w-7xl px-4 pb-16 pt-28 md:px-8">
        <div className="mb-8 space-y-2">
          <div className="text-xs font-semibold tracking-[0.22em] text-[#d9b97c] uppercase">
            Curated Infrastructure
          </div>
          <h1 className="font-display text-4xl font-semibold text-[#f4efe6] md:text-5xl">
            Amenities, Clubhouse &amp; Specifications
          </h1>
          <p className="max-w-2xl text-sm text-[#f4efe6]/72">
            Explore residents-only sky pools, private lounges, fitness pavilions, landscaped podium walks, and architectural construction specifications.
          </p>
        </div>

        <AmenitiesPageClient project={project} amenities={amenities} />
      </main>
      <Footer project={project} />
    </div>
  );
}
