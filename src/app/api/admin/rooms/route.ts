import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedProfile, hasAdminRole } from "@/lib/auth/session";
import {
  adminUpdateRoom,
  getLocalProfileByIdSync,
} from "@/lib/db/repository";

export async function PATCH(req: NextRequest) {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  if (!user || !hasAdminRole(user)) {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }
  try {
    const body = await req.json();
    const { id, ...patch } = body ?? {};
    if (!id) {
      return NextResponse.json({ error: "Room id is required." }, { status: 400 });
    }
    const room = adminUpdateRoom(user.id, String(id), patch);
    return NextResponse.json({ room });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Room update failed." },
      { status: 400 }
    );
  }
}
