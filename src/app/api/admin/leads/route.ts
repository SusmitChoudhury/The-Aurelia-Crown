import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedProfile, hasAdminRole } from "@/lib/auth/session";
import {
  adminUpdateLeadStatus,
  getLocalProfileByIdSync,
} from "@/lib/db/repository";

export async function PATCH(req: NextRequest) {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  if (!user || !hasAdminRole(user)) {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }
  try {
    const { table, id, status } = await req.json();
    if (
      (table !== "enquiries" && table !== "site_visit_requests") ||
      !id ||
      !status
    ) {
      return NextResponse.json({ error: "Invalid lead status update." }, { status: 400 });
    }
    adminUpdateLeadStatus(user.id, table, String(id), String(status));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lead update failed." },
      { status: 400 }
    );
  }
}
