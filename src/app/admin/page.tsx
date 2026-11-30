import React from "react";
import { getAuthenticatedProfile, hasAdminRole } from "@/lib/auth/session";
import {
  getAdminOverviewDashboard,
  getAmenitiesList,
  getApartmentTypesCatalog,
  getApartmentUnits,
  getGalleryImagesList,
  getLocalProfileByIdSync,
  getProjectConfig,
} from "@/lib/db/repository";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { AdminLoginGate } from "@/components/admin/AdminLoginGate";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [project, user] = await Promise.all([
    getProjectConfig(),
    getAuthenticatedProfile(getLocalProfileByIdSync),
  ]);

  if (!user || !hasAdminRole(user)) {
    return (
      <div className="min-h-screen">
        <Navbar project={project} user={user} />
        <main className="mx-auto flex max-w-xl items-center justify-center px-4 pb-20 pt-32">
          <AdminLoginGate currentUserEmail={user?.email ?? null} />
        </main>
        <Footer project={project} />
      </div>
    );
  }

  const [overview, apartmentTypes, units, amenities, gallery] = await Promise.all([
    getAdminOverviewDashboard(),
    getApartmentTypesCatalog({ includeInactive: true }),
    getApartmentUnits({ includeArchived: true }),
    getAmenitiesList(),
    getGalleryImagesList(),
  ]);

  return (
    <div className="min-h-screen">
      <Navbar project={project} user={user} />
      <main className="mx-auto max-w-7xl px-4 pb-16 pt-28 md:px-8">
        <AdminDashboardClient
          adminUser={user}
          initialData={{
            project,
            apartmentTypes,
            units,
            amenities,
            gallery,
            ...overview,
          }}
        />
      </main>
      <Footer project={project} />
    </div>
  );
}
