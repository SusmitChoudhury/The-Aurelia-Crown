"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface GlassSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  intensity?: "subtle" | "medium" | "elevated";
  padding?: string;
}

export function GlassSurface({
  children,
  className,
  intensity = "medium",
  ...props
}: GlassSurfaceProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl transition-all duration-300",
        intensity === "subtle" && "liquid-glass bg-[#0e121b]/45",
        intensity === "medium" && "liquid-glass",
        intensity === "elevated" && "liquid-glass-elevated",
        className
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#ecd4a4]/45 to-transparent"
      />
      {children}
    </div>
  );
}

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "gold" | "glass" | "danger";
  size?: "sm" | "md" | "lg";
}

export function GlassButton({
  children,
  className,
  variant = "glass",
  size = "md",
  ...props
}: GlassButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-wide transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer",
        size === "sm" && "px-4 py-2 text-xs",
        size === "md" && "px-6 py-3 text-sm",
        size === "lg" && "px-7 py-3.5 text-sm md:text-base",
        variant === "gold" && "liquid-glass-gold-cta font-semibold",
        variant === "glass" &&
          "liquid-glass-pill text-[#f4efe6] hover:border-[#d9b97c]/50 hover:bg-white/[0.11]",
        variant === "danger" &&
          "rounded-full border border-rose-400/35 bg-rose-950/50 text-rose-100 backdrop-blur-xl hover:border-rose-400/60 hover:bg-rose-900/60",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function GlassBadge({
  children,
  tone = "champagne",
  className,
}: {
  children: React.ReactNode;
  tone?: "champagne" | "neutral" | "emerald" | "amber" | "rose";
  className?: string;
}) {
  const toneClasses = {
    champagne:
      "border-[#d9b97c]/40 bg-[#d9b97c]/12 text-[#ecd4a4]",
    neutral:
      "border-white/15 bg-white/[0.06] text-[#f4efe6]/85",
    emerald:
      "border-emerald-400/35 bg-emerald-500/12 text-emerald-200",
    amber:
      "border-amber-300/35 bg-amber-500/12 text-amber-200",
    rose:
      "border-rose-400/35 bg-rose-500/12 text-rose-200",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium tracking-[0.14em] uppercase backdrop-blur-md",
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function BrandCrest({
  logoUrl,
  size = 38,
}: {
  logoUrl?: string | null;
  size?: number;
}) {
  if (logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logoUrl}
        alt="Brand Logo"
        style={{ width: size, height: size }}
        className="rounded-xl object-contain border border-[#d9b97c]/30 bg-black/40 p-1"
      />
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className="relative flex items-center justify-center rounded-xl border border-[#d9b97c]/45 bg-gradient-to-br from-[#232937]/90 via-[#121620]/95 to-[#090b10] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
    >
      <svg
        viewBox="0 0 36 36"
        className="h-5 w-5 text-[#e8cfa0]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M18 4L30 11V25L18 32L6 25V11L18 4Z"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M18 9L24 19H12L18 9Z"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <path
          d="M13 23H23"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
