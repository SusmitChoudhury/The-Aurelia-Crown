import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { bootstrapAdminAccount } from "@/lib/db/repository";

/**
 * Secure Administrator Bootstrap Route.
 * Strictly gated by ADMIN_BOOTSTRAP_SECRET — never accessible publicly without the secret.
 */
export async function POST(req: NextRequest) {
  const expectedSecret = process.env.ADMIN_BOOTSTRAP_SECRET;
  const providedSecret = req.headers.get("x-bootstrap-secret") || "";

  if (!expectedSecret || expectedSecret.startsWith("replace-with")) {
    return NextResponse.json(
      { error: "ADMIN_BOOTSTRAP_SECRET must be set on the server before bootstrapping." },
      { status: 403 }
    );
  }

  const a = Buffer.from(providedSecret);
  const b = Buffer.from(expectedSecret);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return NextResponse.json({ error: "Invalid bootstrap secret." }, { status: 403 });
  }

  try {
    const { fullName, email, password } = await req.json();
    if (!email || !password || String(password).length < 10) {
      return NextResponse.json(
        { error: "Valid email and strong password (min 10 chars) required." },
        { status: 400 }
      );
    }
    const admin = bootstrapAdminAccount({
      fullName: String(fullName || "Project Administrator"),
      email: String(email),
      password: String(password),
    });
    return NextResponse.json({ admin }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Bootstrap failed." },
      { status: 400 }
    );
  }
}
