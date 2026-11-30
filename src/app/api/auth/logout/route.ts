import { NextResponse } from "next/server";
import { clearLocalSessionCookie } from "@/lib/auth/session";
import {
  createSupabaseServerClient,
  isSupabaseServerConfigured,
} from "@/lib/db/supabase-server";

export async function POST() {
  try {
    if (isSupabaseServerConfigured()) {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    }
    await clearLocalSessionCookie();
    return NextResponse.json({ ok: true });
  } catch {
    await clearLocalSessionCookie();
    return NextResponse.json({ ok: true });
  }
}
