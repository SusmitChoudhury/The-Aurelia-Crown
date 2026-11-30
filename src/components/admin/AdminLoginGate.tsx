"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, KeyRound, LogIn } from "lucide-react";
import { GlassButton, GlassSurface } from "@/components/glass/LiquidGlass";

export function AdminLoginGate({
  currentUserEmail,
}: {
  currentUserEmail?: string | null;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("admin@edgelab.sample");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitAdminLogin(
    e?: React.FormEvent,
    overrideEmail?: string,
    overridePassword?: string
  ) {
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
      if (!roles.includes("admin") && !roles.includes("sales_manager")) {
        throw new Error("Signed-in account does not hold Admin privileges.");
      }

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <GlassSurface intensity="elevated" className="w-full max-w-md p-8">
      <div className="text-center">
        <ShieldCheck className="mx-auto h-10 w-10 text-[#d9b97c]" />
        <div className="mt-3 text-[11px] font-semibold tracking-[0.22em] text-[#d9b97c] uppercase">
          Administrator Console
        </div>
        <h1 className="font-display mt-1 text-3xl font-semibold text-[#f4efe6]">
          Restricted Admin Access
        </h1>
        <p className="mt-2 text-xs text-[#f4efe6]/68">
          {currentUserEmail
            ? `Currently signed in as ${currentUserEmail} (customer). Sign in with administrator credentials to open the control console.`
            : "Sign in with bootstrapped administrator credentials to manage units, rooms, prices, bookings, and CMS settings."}
        </p>
      </div>

      <form onSubmit={submitAdminLogin} className="mt-6 space-y-3.5">
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-widest text-[#f4efe6]/65">
            Admin Email
          </label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-widest text-[#f4efe6]/65">
            Admin Password
          </label>
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter admin password"
            className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
          />
        </div>

        {error && (
          <div className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-3.5 py-2 text-xs text-rose-200">
            {error}
          </div>
        )}

        <GlassButton type="submit" variant="gold" className="w-full" disabled={loading}>
          <LogIn className="h-4 w-4" />
          <span>{loading ? "Authorizing..." : "Sign In to Admin Console"}</span>
        </GlassButton>
      </form>

      {/* Demo Admin Credential Helper */}
      <div className="mt-5 rounded-2xl border border-[#d9b97c]/30 bg-black/40 p-4 text-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="font-semibold text-[#ecd4a4]">Demo Admin Credentials</div>
            <div className="font-mono-num mt-0.5 text-[11px] text-[#f4efe6]/75">
              admin@edgelab.sample / AdminDemo@2026
            </div>
          </div>
          <GlassButton
            type="button"
            variant="glass"
            size="sm"
            disabled={loading}
            onClick={() =>
              submitAdminLogin(undefined, "admin@edgelab.sample", "AdminDemo@2026")
            }
          >
            <KeyRound className="h-3 w-3 text-[#d9b97c]" />
            Demo Admin Login
          </GlassButton>
        </div>
      </div>

      <div className="mt-5 text-center">
        <Link href="/" className="text-xs text-[#f4efe6]/60 hover:text-[#ecd4a4]">
          ← Return to Residence Website
        </Link>
      </div>
    </GlassSurface>
  );
}
