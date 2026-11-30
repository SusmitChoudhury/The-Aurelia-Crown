"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Building2, Calendar, Mail, MapPin } from "lucide-react";
import { GlassBadge, GlassButton, GlassSurface } from "@/components/glass/LiquidGlass";
import { GlassEnquiryCard } from "@/components/forms/GlassEnquiryCard";
import { SiteVisitModal } from "@/components/forms/SiteVisitModal";
import type { ApartmentType, ProjectConfig } from "@/types/domain";

export function LocationPageClient({
  project,
  apartmentTypes,
}: {
  project: ProjectConfig;
  apartmentTypes: ApartmentType[];
}) {
  const [visitOpen, setVisitOpen] = useState(false);

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-12">
        <GlassSurface intensity="elevated" className="space-y-5 p-6 md:p-8 lg:col-span-6">
          <GlassBadge tone="champagne">
            <MapPin className="h-3 w-3" /> Verified Address &amp; Site Lounge
          </GlassBadge>
          <h2 className="font-display text-3xl font-semibold text-[#f4efe6] md:text-4xl">
            {project.locationLabel}
          </h2>
          <div className="rounded-2xl border border-[#d9b97c]/30 bg-black/35 p-4">
            <div className="text-[10px] tracking-[0.18em] text-[#d9b97c] uppercase">
              Full Project &amp; Sales Gallery Address
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-[#f4efe6]">
              {project.address || "Address configurable in Builder Admin CMS"}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#f4efe6]/70">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-[#d9b97c]" />
                {project.contactEmail}
              </span>
              {project.contactPhone && (
                <span className="font-mono-num text-[#ecd4a4]">Desk: {project.contactPhone}</span>
              )}
            </div>
          </div>

          <div className="space-y-2.5">
            {project.connectivity.map((item, idx) => (
              <div key={idx} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="text-xs font-semibold text-[#ecd4a4]">{item.label}</div>
                <div className="mt-1 text-xs text-[#f4efe6]/70">{item.detail}</div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <GlassButton variant="gold" onClick={() => setVisitOpen(true)}>
              <Calendar className="h-4 w-4" />
              <span>Book Private Site Visit</span>
            </GlassButton>
            <Link href="/pre-book">
              <GlassButton variant="glass">Proceed to Online Pre-Booking</GlassButton>
            </Link>
          </div>
        </GlassSurface>

        <div className="space-y-6 lg:col-span-6">
          <GlassSurface intensity="medium" className="p-5">
            <div className="mb-3 flex items-center justify-between text-xs text-[#d9b97c]">
              <span className="flex items-center gap-2 uppercase tracking-[0.16em]">
                <Building2 className="h-4 w-4" /> Architectural Site Radar
              </span>
              <span className="text-[#f4efe6]/55">Indicative Corridor Plot</span>
            </div>
            <svg viewBox="0 0 640 280" className="h-56 w-full rounded-2xl bg-[#07090f]">
              <g stroke="rgba(255,255,255,0.06)" strokeWidth="1">
                <line x1="0" y1="70" x2="640" y2="70" />
                <line x1="0" y1="140" x2="640" y2="140" />
                <line x1="0" y1="210" x2="640" y2="210" />
                <line x1="160" y1="0" x2="160" y2="280" />
                <line x1="320" y1="0" x2="320" y2="280" />
                <line x1="480" y1="0" x2="480" y2="280" />
              </g>
              <path
                d="M20 240 Q 200 175 320 140 T 620 50"
                fill="none"
                stroke="rgba(217,185,124,0.42)"
                strokeWidth="3"
              />
              <circle cx="320" cy="140" r="105" fill="none" stroke="rgba(217,185,124,0.16)" strokeDasharray="4 4" />
              <circle cx="320" cy="140" r="58" fill="none" stroke="rgba(217,185,124,0.28)" />
              <circle cx="320" cy="140" r="8" fill="#ecd4a4" />
              <text x="320" y="176" textAnchor="middle" fill="#ecd4a4" fontSize="13" fontWeight="600">
                {project.projectName}
              </text>
              <text x="320" y="194" textAnchor="middle" fill="rgba(244,239,230,0.65)" fontSize="10">
                {project.locationLabel}
              </text>
            </svg>
          </GlassSurface>

          <GlassEnquiryCard
            apartmentTypes={apartmentTypes}
            sourcePage="location-page"
            title="Advisory Consultation & Brochure Request"
            subtitle="Registered straight to our advisory desk — private, no cold spam calls."
          />
        </div>
      </div>

      <SiteVisitModal
        open={visitOpen}
        onClose={() => setVisitOpen(false)}
        apartmentTypes={apartmentTypes}
      />
    </div>
  );
}
