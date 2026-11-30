import { NextResponse } from "next/server";
import { getProjectConfig } from "@/lib/db/repository";
import { isSupabaseServerConfigured } from "@/lib/db/supabase-server";
import { isLiveRazorpayConfigured } from "@/lib/payments/razorpay";

export async function GET() {
  try {
    const project = await getProjectConfig();
    return NextResponse.json({
      ok: true,
      databaseMode: isSupabaseServerConfigured() ? "supabase" : "local_sqlite_demo",
      paymentMode:
        project.isLivePaymentEnabled && isLiveRazorpayConfigured()
          ? "razorpay_live"
          : "razorpay_demo",
      projectName: project.projectName,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Health check error" },
      { status: 500 }
    );
  }
}
