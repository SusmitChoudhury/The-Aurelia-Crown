"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import { GlassButton, GlassSurface } from "@/components/glass/LiquidGlass";

function VerifyEmailInner() {
  const sp = useSearchParams();
  const token = sp.get("token");
  const [status, setStatus] = useState<"loading" | "ok" | "err">(
    token ? "loading" : "err"
  );
  const [message, setMessage] = useState(
    token ? "Verifying token..." : "Missing verification token."
  );

  useEffect(() => {
    if (!token) return;
    fetch("/api/auth/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((r) => r.json())
      .then((res) => {
        if (res.success) {
          setStatus("ok");
          setMessage(res.message || "Email verified cleanly.");
        } else {
          setStatus("err");
          setMessage(res.message || res.error || "Invalid token.");
        }
      })
      .catch(() => {
        setStatus("err");
        setMessage("Unable to verify email token.");
      });
  }, [token]);

  return (
    <GlassSurface intensity="elevated" className="w-full max-w-md p-8 text-center">
      {status === "ok" ? (
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-300" />
      ) : status === "err" ? (
        <AlertTriangle className="mx-auto h-10 w-10 text-rose-300" />
      ) : null}
      <h1 className="font-display mt-4 text-3xl font-semibold text-[#f4efe6]">
        Email Verification
      </h1>
      <p className="mt-2 text-sm text-[#f4efe6]/75">{message}</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/dashboard">
          <GlassButton variant="gold">Go to Customer Portal</GlassButton>
        </Link>
        <Link href="/auth/login">
          <GlassButton variant="glass">Sign In</GlassButton>
        </Link>
      </div>
    </GlassSurface>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Suspense fallback={<div className="text-sm text-[#d9b97c]">Verifying...</div>}>
        <VerifyEmailInner />
      </Suspense>
    </div>
  );
}
