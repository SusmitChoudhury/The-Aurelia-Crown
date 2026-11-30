import React from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedProfile } from "@/lib/auth/session";
import {
  getApartmentTypesCatalog,
  getCustomerDashboardData,
  getLocalProfileByIdSync,
  getProjectConfig,
} from "@/lib/db/repository";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CustomerDashboardClient } from "@/components/dashboard/CustomerDashboardClient";

export const dynamic = "force-dynamic";

export default async function CustomerDashboardPage() {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  if (!user) {
    redirect("/auth/login");
  }

  const [project, apartmentTypes, dashboardData] = await Promise.all([
    getProjectConfig(),
    getApartmentTypesCatalog(),
    getCustomerDashboardData(user.id),
  ]);

  return (
    <div className="min-h-screen">
      <Navbar project={project} user={user} />
      <main className="mx-auto max-w-7xl px-4 pb-16 pt-28 md:px-8">
        <CustomerDashboardClient
          initialUser={user}
          apartmentTypes={apartmentTypes}
          initialBookings={dashboardData.bookings}
          initialPayments={dashboardData.payments}
          initialRefunds={dashboardData.refunds}
          initialSaved={dashboardData.savedApartments}
          initialEnquiries={dashboardData.enquiries}
          initialSiteVisits={dashboardData.siteVisits}
          initialNotifications={dashboardData.notifications}
        />
      </main>
      <Footer project={project} />
    </div>
  );
}
