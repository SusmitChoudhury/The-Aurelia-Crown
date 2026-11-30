"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { GlassButton, GlassSurface } from "@/components/glass/LiquidGlass";

function ResetPasswordInner() {
  const sp = useSearchParams();
  const token = sp.get("token") || "";
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const json = await res.json();
      setOk(Boolean(res.ok && json.success));
      setMessage(json.message || json.error || "Password update completed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <GlassSurface intensity="elevated" className="w-full max-w-md p-8">
      <ShieldCheck className="h-8 w-8 text-[#d9b97c]" />
      <h1 className="font-display mt-3 text-3xl font-semibold text-[#f4efe6]">
        Set New Password
      </h1>
      <p className="mt-1 text-xs text-[#f4efe6]/68">
        Choose a secure password of at least 8 characters.
      </p>

      {ok ? (
        <div className="mt-6 space-y-4">
          <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
            {message}
          </div>
          <Link href="/auth/login" className="block">
            <GlassButton variant="gold" className="w-full">
              Proceed to Sign In
            </GlassButton>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            required
            type="password"
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New strong password"
            className="liquid-glass-input w-full rounded-xl px-4 py-3 text-sm"
          />
          {message && (
            <div className="rounded-xl border border-rose-400/35 bg-rose-500/15 p-3 text-xs text-rose-200">
              {message}
            </div>
          )}
          <GlassButton type="submit" variant="gold" className="w-full" disabled={loading}>
            {loading ? "Updating..." : "Update Password"}
          </GlassButton>
        </form>
      )}
    </GlassSurface>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Suspense fallback={<div className="text-sm text-[#d9b97c]">Loading...</div>}>
        <ResetPasswordInner />
      </Suspense>
    </div>
  );
}
