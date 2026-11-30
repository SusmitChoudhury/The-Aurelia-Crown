"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus, CheckCircle2, ArrowRight } from "lucide-react";
import { BrandCrest, GlassButton, GlassSurface } from "@/components/glass/LiquidGlass";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verifyPreviewUrl, setVerifyPreviewUrl] = useState<string | null>(null);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, phone, city, password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Registration failed");
      setVerifyPreviewUrl(json.verificationPreviewUrl || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-12">
      <div className="fixed inset-0 z-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/master-suite.jpg"
          alt="Luxury suite backdrop"
          className="h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07090d]/85 via-[#090d16]/82 to-[#07090d]/95" />
      </div>

      <GlassSurface intensity="elevated" className="relative z-10 w-full max-w-md p-8">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <BrandCrest size={34} />
            <span className="font-display text-lg font-semibold text-[#f4efe6]">
              Private Registry
            </span>
          </Link>
          <Link href="/" className="text-xs text-[#f4efe6]/60 hover:text-[#ecd4a4]">
            ← Back
          </Link>
        </div>

        {verifyPreviewUrl ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-5">
              <CheckCircle2 className="h-8 w-8 text-emerald-300" />
              <h2 className="font-display mt-3 text-2xl font-semibold text-[#f4efe6]">
                Account Created
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#f4efe6]/78">
                A verification email has been issued. In local demo mode without SMTP credentials, click below to verify your email right away:
              </p>
              <a
                href={verifyPreviewUrl}
                className="liquid-glass-gold-cta mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold uppercase"
              >
                Verify Email Now
              </a>
            </div>
            <GlassButton
              variant="glass"
              className="w-full"
              onClick={() => {
                router.push("/dashboard");
                router.refresh();
              }}
            >
              Continue to Customer Dashboard <ArrowRight className="h-4 w-4" />
            </GlassButton>
          </div>
        ) : (
          <>
            <div className="mt-6 space-y-1.5">
              <h1 className="font-display text-3xl font-semibold text-[#f4efe6]">
                Customer Registration
              </h1>
              <p className="text-xs text-[#f4efe6]/68">
                Save apartment configurations, book priority tours, and access online pre-booking.
              </p>
            </div>

            <form onSubmit={handleRegister} className="mt-6 space-y-3.5">
              <div>
                <label className="mb-1 block text-[10px] font-semibold tracking-[0.15em] text-[#f4efe6]/65 uppercase">
                  Full Name
                </label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full legal name"
                  className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-semibold tracking-[0.15em] text-[#f4efe6]/65 uppercase">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] font-semibold tracking-[0.15em] text-[#f4efe6]/65 uppercase">
                    Phone
                  </label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold tracking-[0.15em] text-[#f4efe6]/65 uppercase">
                    City
                  </label>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-semibold tracking-[0.15em] text-[#f4efe6]/65 uppercase">
                  Password (min 8 characters)
                </label>
                <input
                  required
                  type="password"
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Strong password"
                  className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-3.5 py-2 text-xs text-rose-200">
                  {error}
                </div>
              )}

              <GlassButton type="submit" variant="gold" className="w-full" disabled={loading}>
                <UserPlus className="h-4 w-4" />
                <span>{loading ? "Registering..." : "Create Customer Account"}</span>
              </GlassButton>
            </form>

            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-[#f4efe6]/65">
              <span>Already registered?</span>
              <Link href="/auth/login" className="font-semibold text-[#ecd4a4] hover:underline">
                Sign In →
              </Link>
            </div>
          </>
        )}
      </GlassSurface>
    </div>
  );
}
