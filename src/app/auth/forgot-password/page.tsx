"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { GlassButton, GlassSurface } from "@/components/glass/LiquidGlass";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetPreviewUrl, setResetPreviewUrl] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      setDone(true);
      setResetPreviewUrl(json.resetPreviewUrl || null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <GlassSurface intensity="elevated" className="w-full max-w-md p-8">
        <h1 className="font-display text-3xl font-semibold text-[#f4efe6]">
          Forgot Password
        </h1>
        <p className="mt-1.5 text-xs text-[#f4efe6]/68">
          Enter your registered email to receive a password reset link.
        </p>

        {done ? (
          <div className="mt-6 space-y-4 rounded-2xl border border-[#d9b97c]/30 bg-[#d9b97c]/10 p-5">
            <MailCheck className="h-8 w-8 text-[#ecd4a4]" />
            <p className="text-xs leading-relaxed text-[#f4efe6]/85">
              If an account exists for <strong>{email}</strong>, a reset link has been generated.
            </p>
            {resetPreviewUrl && (
              <Link
                href={resetPreviewUrl.replace(/^https?:\/\/[^/]+/, "")}
                className="liquid-glass-gold-cta inline-flex w-full justify-center rounded-full py-2.5 text-xs font-semibold uppercase"
              >
                Open Demo Reset Link
              </Link>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@domain.com"
              className="liquid-glass-input w-full rounded-xl px-4 py-3 text-sm"
            />
            <GlassButton type="submit" variant="gold" className="w-full" disabled={loading}>
              {loading ? "Sending..." : "Send Reset Instructions"}
            </GlassButton>
          </form>
        )}

        <div className="mt-5 text-center">
          <Link href="/auth/login" className="text-xs text-[#d9b97c] hover:underline">
            ← Return to Sign In
          </Link>
        </div>
      </GlassSurface>
    </div>
  );
}
