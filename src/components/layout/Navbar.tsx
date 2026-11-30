"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  UserCheck,
  Sparkles,
  LogIn,
} from "lucide-react";
import { BrandCrest } from "@/components/glass/LiquidGlass";
import { ZoomLink } from "@/components/layout/PageTransitionProvider";
import { cn } from "@/lib/utils";
import type { ProjectConfig, UserProfile } from "@/types/domain";

const NAV_LINKS = [
  { label: "Home", href: "/", imageUrl: "/images/hero-tower.jpg" },
  { label: "Main Hall", href: "/#main-hall", imageUrl: "/images/arrival-lobby.jpg" },
  { label: "Residences", href: "/residences", imageUrl: "/images/warm-living.jpg" },
  { label: "3D Explorer", href: "/explorer", imageUrl: "/images/living-penthouse.jpg" },
  { label: "Amenities", href: "/amenities", imageUrl: "/images/amenities-club.jpg" },
  { label: "Gallery", href: "/gallery", imageUrl: "/images/master-suite.jpg" },
  { label: "Address & Visit", href: "/location", imageUrl: "/images/sky-gardens.jpg" },
];

export function Navbar({
  project,
  user,
}: {
  project: ProjectConfig;
  user: UserProfile | null;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 md:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        {/* Left Brand Pill */}
        <ZoomLink
          href="/"
          imageUrl="/images/hero-tower.jpg"
          label={project.projectName}
          className="liquid-glass-pill group flex min-w-0 max-w-[54vw] shrink-0 items-center gap-2.5 rounded-full py-1.5 pl-2 pr-3.5 transition-all hover:border-[#d9b97c]/45 sm:max-w-none sm:gap-3 sm:py-2 sm:pl-2.5 sm:pr-5"
        >
          <div className="shrink-0">
            <BrandCrest logoUrl={project.logoUrl} size={34} />
          </div>
          <div className="min-w-0 leading-tight">
            <div className="font-display truncate text-sm font-semibold tracking-wide text-[#f4efe6] sm:text-base md:text-lg">
              {project.projectName}
            </div>
            <div className="hidden truncate text-[10px] tracking-[0.16em] text-[#d9b97c]/85 uppercase sm:block">
              {project.builderName}
            </div>
          </div>
        </ZoomLink>

        {/* Center Liquid Glass Navigation Pill */}
        <nav
          aria-label="Primary Navigation"
          className="liquid-glass-pill hidden items-center gap-0.5 rounded-full p-1.5 xl:flex"
        >
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : !item.href.includes("#") && pathname.startsWith(item.href);
            return (
              <ZoomLink
                key={item.href}
                href={item.href}
                imageUrl={item.imageUrl}
                label={item.label}
                className={cn(
                  "whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-medium tracking-wide transition-all duration-200",
                  active
                    ? "bg-[#d9b97c]/20 text-[#ecd4a4] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
                    : "text-[#f4efe6]/78 hover:bg-white/[0.08] hover:text-[#f4efe6]"
                )}
              >
                {item.label}
              </ZoomLink>
            );
          })}
        </nav>

        {/* Right Actions Pill (Public Customer Redirects Only — Never Exposes Admin in Nav) */}
        <div className="flex shrink-0 items-center gap-2">
          {user ? (
            <ZoomLink
              href="/dashboard"
              imageUrl="/images/arrival-lobby.jpg"
              label="Customer Portal"
              className="liquid-glass-pill hidden items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium text-[#f4efe6] transition hover:border-[#d9b97c]/45 sm:inline-flex"
            >
              <UserCheck className="h-3.5 w-3.5 text-[#d9b97c]" />
              <span className="max-w-[100px] truncate">{user.fullName.split(" ")[0]}</span>
            </ZoomLink>
          ) : (
            <ZoomLink
              href="/auth/login"
              imageUrl="/images/arrival-lobby.jpg"
              label="Account Sign In"
              className="liquid-glass-pill hidden items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium text-[#f4efe6] transition hover:border-[#d9b97c]/45 sm:inline-flex"
            >
              <LogIn className="h-3.5 w-3.5 text-[#d9b97c]" />
              Account
            </ZoomLink>
          )}

          <ZoomLink
            href="/pre-book"
            imageUrl="/images/arrival-lobby.jpg"
            label="Online Pre-Booking"
            className="liquid-glass-gold-cta inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold tracking-wider uppercase md:px-5 md:py-2.5"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Pre-Book</span>
          </ZoomLink>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="liquid-glass-pill flex h-10 w-10 items-center justify-center rounded-full text-[#f4efe6] xl:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Liquid Glass Drawer */}
      {mobileOpen && (
        <div className="liquid-glass-elevated mx-auto mt-3 max-w-7xl rounded-3xl p-4 xl:hidden">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {NAV_LINKS.map((item) => (
              <ZoomLink
                key={item.href}
                href={item.href}
                imageUrl={item.imageUrl}
                label={item.label}
                onClick={() => setMobileOpen(false)}
                className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-medium text-[#f4efe6]/90 hover:border-[#d9b97c]/40"
              >
                {item.label}
              </ZoomLink>
            ))}
            <ZoomLink
              href={user ? "/dashboard" : "/auth/login"}
              imageUrl="/images/arrival-lobby.jpg"
              label={user ? "Customer Portal" : "Sign In"}
              onClick={() => setMobileOpen(false)}
              className="rounded-2xl border border-[#d9b97c]/30 bg-[#d9b97c]/10 px-4 py-3 text-sm font-medium text-[#ecd4a4]"
            >
              {user ? "Customer Portal" : "Sign In / Register"}
            </ZoomLink>
            <ZoomLink
              href="/pre-book"
              imageUrl="/images/arrival-lobby.jpg"
              label="Online Pre-Booking"
              onClick={() => setMobileOpen(false)}
              className="rounded-2xl border border-[#d9b97c]/40 bg-[#d9b97c]/20 px-4 py-3 text-sm font-semibold text-[#ecd4a4]"
            >
              Online Pre-Book
            </ZoomLink>
          </div>
        </div>
      )}
    </header>
  );
}
