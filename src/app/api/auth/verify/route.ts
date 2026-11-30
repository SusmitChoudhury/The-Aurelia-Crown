import { NextRequest, NextResponse } from "next/server";
import { verifyEmailWithToken } from "@/lib/db/repository";

export async function POST(req: NextRequest) {
  try {
    const { token } = await req.json();
    if (!token) {
      return NextResponse.json({ error: "Verification token is required." }, { status: 400 });
    }
    const result = await verifyEmailWithToken(String(token));
    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Verification error." },
      { status: 500 }
    );
  }
}
