import { NextResponse } from "next/server";
import { getAuthenticatedProfile } from "@/lib/auth/session";
import {
  getCustomerDashboardData,
  getLocalProfileByIdSync,
} from "@/lib/db/repository";

export async function GET() {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const data = await getCustomerDashboardData(user.id);
  return NextResponse.json({ user, ...data });
}
