import { NextResponse } from "next/server";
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

export async function GET() {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  if (!user || !hasAdminRole(user)) {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }

  const [overview, project, apartmentTypes, units, amenities, gallery] =
    await Promise.all([
      getAdminOverviewDashboard(),
      getProjectConfig(),
      getApartmentTypesCatalog({ includeInactive: true }),
      getApartmentUnits({ includeArchived: true }),
      getAmenitiesList(),
      getGalleryImagesList(),
    ]);

  return NextResponse.json({
    adminUser: user,
    project,
    apartmentTypes,
    units,
    amenities,
    gallery,
    ...overview,
  });
}
