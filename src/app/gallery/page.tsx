import React from "react";
import { getAuthenticatedProfile } from "@/lib/auth/session";
import {
  getGalleryImagesList,
  getLocalProfileByIdSync,
  getProjectConfig,
} from "@/lib/db/repository";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { GalleryPageClient } from "@/components/gallery/GalleryPageClient";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const [project, gallery, user] = await Promise.all([
    getProjectConfig(),
    getGalleryImagesList(),
    getAuthenticatedProfile(getLocalProfileByIdSync),
  ]);

  return (
    <div className="min-h-screen">
      <Navbar project={project} user={user} />
      <main className="mx-auto max-w-7xl px-4 pb-16 pt-28 md:px-8">
        <div className="mb-8 space-y-2">
          <div className="text-xs font-semibold tracking-[0.22em] text-[#d9b97c] uppercase">
            Architectural Perspective Archive
          </div>
          <h1 className="font-display text-4xl font-semibold text-[#f4efe6] md:text-5xl">
            Visual Gallery &amp; Interiors
          </h1>
          <p className="max-w-2xl text-sm text-[#f4efe6]/72">
            Browse exterior elevations, warm oak &amp; travertine interiors, spa bathrooms, clubhouse amenities, and twilight courtyards.
          </p>
        </div>

        <GalleryPageClient gallery={gallery} />
      </main>
      <Footer project={project} />
    </div>
  );
}
