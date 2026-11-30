"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight, Sparkles } from "lucide-react";
import { GlassBadge, GlassButton, GlassSurface } from "@/components/glass/LiquidGlass";
import { cn } from "@/lib/utils";
import type { AmenityItem, ProjectConfig } from "@/types/domain";

export function AmenitiesPageClient({
  project,
  amenities,
}: {
  project: ProjectConfig;
  amenities: AmenityItem[];
}) {
  const [activeId, setActiveId] = useState<string>(amenities[0]?.id || "");
  const activeAmenity = useMemo(
    () => amenities.find((a) => a.id === activeId) || amenities[0],
    [amenities, activeId]
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {amenities.map((a) => {
          const active = activeAmenity?.id === a.id;
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => setActiveId(a.id)}
              className={cn(
                "rounded-full px-5 py-2.5 text-xs font-medium tracking-wider uppercase transition cursor-pointer",
                active
                  ? "liquid-glass-gold-cta font-semibold text-[#090b10]"
                  : "liquid-glass-pill text-[#f4efe6]/82 hover:border-[#d9b97c]/45"
              )}
            >
              {a.title}
            </button>
          );
        })}
      </div>

      {activeAmenity && (
        <GlassSurface intensity="elevated" className="overflow-hidden p-5 md:p-7">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="overflow-hidden rounded-2xl border border-white/10 lg:col-span-7">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeAmenity.imageUrl || "/images/amenities-club.jpg"}
                alt={activeAmenity.title}
                className="h-[320px] w-full object-cover md:h-[420px]"
              />
            </div>
            <div className="space-y-4 lg:col-span-5">
              <GlassBadge tone="champagne">
                <Sparkles className="h-3 w-3" /> Architectural Infrastructure
              </GlassBadge>
              <h2 className="font-display text-3xl font-semibold text-[#f4efe6] md:text-4xl">
                {activeAmenity.title}
              </h2>
              <p className="text-sm font-medium text-[#d9b97c]">{activeAmenity.subtitle}</p>
              <p className="text-sm leading-relaxed text-[#f4efe6]/75">
                {activeAmenity.description}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/pre-book">
                  <GlassButton variant="gold">
                    <span>Pre-Book Residence</span>
                    <ArrowRight className="h-4 w-4" />
                  </GlassButton>
                </Link>
                <Link href="/location">
                  <GlassButton variant="glass">Schedule Site Tour</GlassButton>
                </Link>
              </div>
            </div>
          </div>
        </GlassSurface>
      )}

      {/* Construction & Infrastructure Specification Matrix */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {project.constructionSpecs.map((spec, idx) => (
          <GlassSurface key={idx} intensity="medium" className="p-5">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-widest text-[#d9b97c] uppercase">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {spec.category}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#f4efe6]/82">{spec.value}</p>
          </GlassSurface>
        ))}
      </div>
    </div>
  );
}
