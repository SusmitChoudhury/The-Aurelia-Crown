import { NextRequest, NextResponse } from "next/server";
import { setLocalSessionCookie } from "@/lib/auth/session";
import { registerCustomerAccount } from "@/lib/db/repository";
import { isSupabaseServerConfigured } from "@/lib/db/supabase-server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fullName, email, password, phone, city } = body ?? {};

    if (!fullName || !email || !password) {
      return NextResponse.json(
        { error: "Full name, email, and password are required." },
        { status: 400 }
      );
    }
    if (String(password).length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }

    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin || "http://localhost:3000";

    const result = await registerCustomerAccount({
      fullName: String(fullName),
      email: String(email),
      password: String(password),
      phone: phone ? String(phone) : undefined,
      city: city ? String(city) : undefined,
      siteUrl,
    });

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    if (!isSupabaseServerConfigured()) {
      await setLocalSessionCookie(result.profile.id);
    }

    return NextResponse.json(
      {
        user: result.profile,
        verificationPreviewUrl: result.verificationPreviewUrl,
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Registration failed.";
    return NextResponse.json(
      { error: message },
      { status: message.includes("already exists") ? 409 : 400 }
    );
  }
}
