import { NextResponse } from "next/server";
import {
  getAmenitiesList,
  getApartmentTypesCatalog,
  getApartmentUnits,
  getGalleryImagesList,
  getProjectConfig,
} from "@/lib/db/repository";

export async function GET() {
  try {
    const [project, apartmentTypes, units, amenities, gallery] = await Promise.all([
      getProjectConfig(),
      getApartmentTypesCatalog(),
      getApartmentUnits(),
      getAmenitiesList(),
      getGalleryImagesList(),
    ]);

    return NextResponse.json({
      project,
      apartmentTypes,
      units,
      amenities,
      gallery,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load catalog" },
      { status: 500 }
    );
  }
}
