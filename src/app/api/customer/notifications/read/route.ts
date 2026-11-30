import { NextResponse } from "next/server";
import { getAuthenticatedProfile, hasAdminRole } from "@/lib/auth/session";
import {
  getLocalProfileByIdSync,
  markNotificationsAsRead,
} from "@/lib/db/repository";

export async function POST() {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  markNotificationsAsRead(user.id, hasAdminRole(user));
  return NextResponse.json({ ok: true });
}
