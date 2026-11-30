"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, ArrowRight, KeyRound, Eye, EyeOff } from "lucide-react";
import { GlassButton, GlassSurface, BrandCrest } from "@/components/glass/LiquidGlass";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitCredentials(e?: React.FormEvent, overrideEmail?: string, overridePassword?: string) {
    if (e) e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: overrideEmail ?? email,
          password: overridePassword ?? password,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Invalid credentials");

      const roles: string[] = json.user?.roles || [];
      if (roles.includes("admin") || roles.includes("sales_manager")) {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-12">
      <div className="fixed inset-0 z-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/arrival-lobby.jpg"
          alt="Luxury arrival lobby backdrop"
          className="h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07090d]/85 via-[#090d16]/80 to-[#07090d]/95" />
      </div>

      <GlassSurface intensity="elevated" className="relative z-10 w-full max-w-md p-8">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 text-sm text-[#ecd4a4]">
            <BrandCrest size={34} />
            <span className="font-display text-lg font-semibold text-[#f4efe6]">
              Private Portal
            </span>
          </Link>
          <Link
            href="/"
            className="text-xs text-[#f4efe6]/60 hover:text-[#ecd4a4]"
          >
            ← Back to Site
          </Link>
        </div>

        <div className="mt-6 space-y-1.5">
          <h1 className="font-display text-3xl font-semibold text-[#f4efe6]">
            Sign In
          </h1>
          <p className="text-xs text-[#f4efe6]/68">
            Access saved residences, pre-booking status, receipts, or console workspace.
          </p>
        </div>

        <form onSubmit={submitCredentials} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold tracking-[0.16em] text-[#f4efe6]/65 uppercase">
              Email Address
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@domain.com"
              className="liquid-glass-input w-full rounded-xl px-4 py-3 text-sm"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-[11px] font-semibold tracking-[0.16em] text-[#f4efe6]/65 uppercase">
                Password
              </label>
              <Link
                href="/auth/forgot-password"
                className="text-xs text-[#d9b97c] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                required
                type={showPw ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="liquid-glass-input w-full rounded-xl px-4 py-3 pr-11 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#f4efe6]/55 hover:text-white cursor-pointer"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <GlassButton
            type="submit"
            variant="gold"
            className="w-full"
            disabled={loading}
          >
            <LogIn className="h-4 w-4" />
            <span>{loading ? "Signing In..." : "Sign In Securely"}</span>
          </GlassButton>
        </form>

        {/* Evaluation Login Helpers: Buyer + Admin Demo */}
        <div className="mt-5 space-y-2.5 rounded-2xl border border-[#d9b97c]/25 bg-black/35 p-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-medium text-[#ecd4a4]">Demo Buyer Account</div>
              <div className="font-mono-num text-[11px] text-[#f4efe6]/60">
                buyer@edgelab.sample / BuyerDemo@2026
              </div>
            </div>
            <GlassButton
              type="button"
              size="sm"
              variant="glass"
              disabled={loading}
              onClick={() =>
                submitCredentials(undefined, "buyer@edgelab.sample", "BuyerDemo@2026")
              }
            >
              <KeyRound className="h-3 w-3 text-[#d9b97c]" />
              Buyer Login
            </GlassButton>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
            <div>
              <div className="font-medium text-[#ecd4a4]">Demo Admin Account</div>
              <div className="font-mono-num text-[11px] text-[#f4efe6]/60">
                admin@edgelab.sample / AdminDemo@2026
              </div>
            </div>
            <GlassButton
              type="button"
              size="sm"
              variant="glass"
              disabled={loading}
              onClick={() =>
                submitCredentials(undefined, "admin@edgelab.sample", "AdminDemo@2026")
              }
            >
              <KeyRound className="h-3 w-3 text-[#d9b97c]" />
              Admin Login
            </GlassButton>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-[#f4efe6]/65">
          <span>New prospective homeowner?</span>
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-1 font-semibold text-[#ecd4a4] hover:underline"
          >
            Create Account <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </GlassSurface>
    </div>
  );
}
