import { NextRequest, NextResponse } from "next/server";
import { createPasswordResetRequest } from "@/lib/db/repository";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email) {
      return NextResponse.json({ error: "Email address is required." }, { status: 400 });
    }
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin || "http://localhost:3000";
    const result = await createPasswordResetRequest(String(email), siteUrl);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to dispatch reset email." },
      { status: 500 }
    );
  }
}
