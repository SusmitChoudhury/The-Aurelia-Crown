import { NextRequest, NextResponse } from "next/server";
import { setLocalSessionCookie } from "@/lib/auth/session";
import { authenticateLocalCredentials } from "@/lib/db/repository";
import {
  createSupabaseServerClient,
  getSupabaseAdminClient,
  isSupabaseServerConfigured,
} from "@/lib/db/supabase-server";
import { mapProfileRow } from "@/lib/db/mappers";
import type { UserRole } from "@/types/domain";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body ?? {};
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    if (isSupabaseServerConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: String(email).trim().toLowerCase(),
        password: String(password),
      });
      if (error || !data.user) {
        return NextResponse.json(
          { error: error?.message || "Invalid email or password." },
          { status: 401 }
        );
      }
      const admin = getSupabaseAdminClient();
      const [{ data: profile }, { data: roles }] = await Promise.all([
        admin.from("profiles").select("*").eq("id", data.user.id).single(),
        admin.from("user_roles").select("role").eq("user_id", data.user.id),
      ]);
      return NextResponse.json({
        user: mapProfileRow(
          profile!,
          ((roles ?? []).map((r) => r.role) as UserRole[]) || ["customer"]
        ),
      });
    }

    const user = await authenticateLocalCredentials(String(email), String(password));
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    await setLocalSessionCookie(user.id);
    return NextResponse.json({ user });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Login failed." },
      { status: 500 }
    );
  }
}
