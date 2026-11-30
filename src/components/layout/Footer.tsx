import React from "react";
import Link from "next/link";
import { BrandCrest, GlassSurface } from "@/components/glass/LiquidGlass";
import type { ProjectConfig } from "@/types/domain";

export function Footer({ project }: { project: ProjectConfig }) {
  return (
    <footer className="relative mt-20 px-4 pb-12 pt-6 md:px-8">
      <div className="mx-auto max-w-7xl">
        <GlassSurface intensity="medium" className="p-8 md:p-12">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="space-y-4 md:col-span-5">
              <div className="flex items-center gap-3">
                <BrandCrest logoUrl={project.logoUrl} size={44} />
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#f4efe6]">
                    {project.projectName}
                  </h3>
                  <p className="text-xs tracking-[0.18em] text-[#d9b97c] uppercase">
                    {project.builderName}
                  </p>
                </div>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#f4efe6]/70">
                {project.tagline}
              </p>
              <div className="inline-flex flex-wrap items-center gap-2 rounded-2xl border border-[#d9b97c]/25 bg-[#d9b97c]/8 px-3.5 py-2 text-xs text-[#ecd4a4]">
                <span>RERA Status: {project.reraNumber || "Configurable via Admin"}</span>
                <span>&bull;</span>
                <span>
                  Possession: {project.possessionDate || "To be supplied"}
                </span>
              </div>
            </div>

            <div className="space-y-3 md:col-span-3">
              <div className="text-xs font-semibold tracking-[0.2em] text-[#d9b97c] uppercase">
                Explore Platform
              </div>
              <ul className="space-y-2 text-sm text-[#f4efe6]/75">
                <li>
                  <Link href="/" className="hover:text-[#ecd4a4]">
                    Main Overview Home
                  </Link>
                </li>
                <li>
                  <Link href="/residences" className="hover:text-[#ecd4a4]">
                    Residences &amp; CAD Drawings
                  </Link>
                </li>
                <li>
                  <Link href="/explorer" className="hover:text-[#ecd4a4]">
                    Interactive 3D Dollhouse
                  </Link>
                </li>
                <li>
                  <Link href="/amenities" className="hover:text-[#ecd4a4]">
                    Amenities &amp; Club
                  </Link>
                </li>
                <li>
                  <Link href="/gallery" className="hover:text-[#ecd4a4]">
                    Architecture Gallery
                  </Link>
                </li>
                <li>
                  <Link href="/location" className="hover:text-[#ecd4a4]">
                    Address &amp; Site Visit
                  </Link>
                </li>
                <li>
                  <Link href="/pre-book" className="hover:text-[#ecd4a4]">
                    Pre-Booking &amp; Reservations
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="hover:text-[#ecd4a4]">
                    Customer Portal
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3 md:col-span-4">
              <div className="text-xs font-semibold tracking-[0.2em] text-[#d9b97c] uppercase">
                Sales Gallery &amp; Address
              </div>
              <div className="space-y-2 text-sm text-[#f4efe6]/75">
                <p className="font-medium text-[#f4efe6]">{project.locationLabel}</p>
                <p className="leading-relaxed">
                  {project.address || "Sales Gallery Address configurable via Builder Admin CMS"}
                </p>
                <p className="font-mono-num text-[#ecd4a4]">{project.contactEmail}</p>
                {project.contactPhone ? (
                  <p className="font-mono-num text-xs text-[#f4efe6]/70">
                    Office Desk: {project.contactPhone}
                  </p>
                ) : (
                  <p className="text-xs text-[#f4efe6]/55">
                    Private Digital Concierge &bull; Book visits via Location / Pre-Book pages
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#f4efe6]/52 md:flex-row md:items-center">
            <p>
              Indicative prices only (1 BHK from ₹60,00,000 &bull; 4 BHK from ₹4,80,00,000). Dimensions, inventory, RERA &amp; legal terms remain builder-configurable. Live payments are{" "}
              {project.isLivePaymentEnabled ? "ENABLED" : "DISABLED (Demo Payment Mode Active)"}.
            </p>
            <p className="shrink-0 font-mono-num text-[#d9b97c]/75">
              EdgeLab Digital Architecture Showcase
            </p>
          </div>
        </GlassSurface>
      </div>
    </footer>
  );
}
