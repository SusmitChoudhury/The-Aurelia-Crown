"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Box, Building2, Compass, Layers, Sparkles } from "lucide-react";
import { GlassBadge, GlassButton, GlassSurface } from "@/components/glass/LiquidGlass";
import { FloorPlanSvg } from "@/components/ui/FloorPlanSvg";
import { formatApartmentBadge } from "@/lib/three/layouts";
import { formatInrCompact, formatInrExact, cn } from "@/lib/utils";
import type { ApartmentType, ApartmentUnit, ProjectConfig } from "@/types/domain";

export function ResidencesDirectoryClient({
  project,
  apartmentTypes,
  units,
}: {
  project: ProjectConfig;
  apartmentTypes: ApartmentType[];
  units: ApartmentUnit[];
}) {
  const [activeId, setActiveId] = useState<string>(apartmentTypes[0]?.id || "");
  const [selectedRoomKey, setSelectedRoomKey] = useState<string | null>(null);

  const activeType = useMemo(
    () => apartmentTypes.find((a) => a.id === activeId) || apartmentTypes[0],
    [apartmentTypes, activeId]
  );

  const matchingUnits = useMemo(
    () => units.filter((u) => u.apartmentTypeId === activeType?.id),
    [units, activeType?.id]
  );

  if (!activeType) return null;

  const isDuplex = activeType.code === "3BHK_DUPLEX" || activeType.code === "4BHK_DUPLEX";
  const rooms = activeType.rooms ?? [];
  const availCount = matchingUnits.filter((u) => u.status === "available").length;

  return (
    <div className="space-y-8">
      {/* All 6 Residence Tiers Overview Matrix */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {apartmentTypes.map((apt) => {
          const selected = apt.id === activeType.id;
          const dup = apt.code === "3BHK_DUPLEX" || apt.code === "4BHK_DUPLEX";
          const typeUnits = units.filter((u) => u.apartmentTypeId === apt.id);
          const avail = typeUnits.filter((u) => u.status === "available").length;
          return (
            <button
              key={apt.id}
              type="button"
              onClick={() => {
                setActiveId(apt.id);
                setSelectedRoomKey(null);
              }}
              className={cn(
                "rounded-2xl border p-5 text-left transition cursor-pointer",
                selected
                  ? "border-[#e8cfa0] bg-[#d9b97c]/15 shadow-lg"
                  : "liquid-glass border-white/10 hover:border-[#d9b97c]/45"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold tracking-[0.18em] text-[#d9b97c] uppercase">
                  {formatApartmentBadge(apt.code)}
                </span>
                <GlassBadge tone={dup ? "emerald" : "neutral"}>
                  {avail}/{typeUnits.length} Available
                </GlassBadge>
              </div>
              <div className="font-display mt-2 text-2xl font-semibold text-[#f4efe6]">
                {apt.name}
              </div>
              <div className="font-mono-num mt-1 text-lg font-semibold text-[#ecd4a4]">
                {formatInrExact(apt.startingPriceInr)}{" "}
                <span className="text-xs font-normal text-[#f4efe6]/60">
                  ({formatInrCompact(apt.startingPriceInr)})
                </span>
              </div>
              <p className="mt-2 line-clamp-2 text-xs text-[#f4efe6]/68">{apt.tagline}</p>
            </button>
          );
        })}
      </div>

      {/* Selected Configuration Engineering CAD Drawing + Technical Schedule */}
      <div className="grid gap-6 lg:grid-cols-12">
        <GlassSurface intensity="elevated" className="p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#d9b97c] uppercase">
                <Compass className="h-3.5 w-3.5" /> Engineering Blueprint CAD
              </div>
              <h2 className="font-display mt-1 text-3xl font-semibold text-[#f4efe6]">
                {activeType.name} Schematic Plan
              </h2>
            </div>
            <Link href={`/explorer?type=${activeType.code}`}>
              <GlassButton variant="gold" size="sm">
                <Box className="h-3.5 w-3.5" />
                <span>Launch 3D Model</span>
              </GlassButton>
            </Link>
          </div>

          <FloorPlanSvg
            code={activeType.code}
            rooms={rooms}
            selectedRoomKey={selectedRoomKey}
            onSelectRoom={setSelectedRoomKey}
            customFloorPlanUrl={activeType.floorPlanUrl}
            projectName={project.projectName}
            tall
          />
        </GlassSurface>

        <GlassSurface intensity="medium" className="flex flex-col justify-between p-6 lg:col-span-5">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <GlassBadge tone="champagne">
                <Sparkles className="h-3 w-3" /> {formatApartmentBadge(activeType.code)}
              </GlassBadge>
              {isDuplex && (
                <GlassBadge tone="emerald">
                  <Building2 className="h-3 w-3" /> 2-Floor Stacked Architecture
                </GlassBadge>
              )}
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/35 p-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[#f4efe6]/50">Indicative Price</span>
                  <div className="font-mono-num text-base font-semibold text-[#ecd4a4]">
                    {formatInrExact(activeType.startingPriceInr)}
                  </div>
                </div>
                <div>
                  <span className="text-[#f4efe6]/50">Booking Token</span>
                  <div className="font-mono-num text-base font-semibold text-[#f4efe6]">
                    {formatInrExact(activeType.bookingAmountInr)}
                  </div>
                </div>
                <div>
                  <span className="text-[#f4efe6]/50">Carpet / Dimensions</span>
                  <div className="text-[#f4efe6]">
                    {activeType.carpetAreaLabel || "Configurable via CMS"}
                  </div>
                </div>
                <div>
                  <span className="text-[#f4efe6]/50">Available Stock</span>
                  <div className="font-mono-num text-emerald-300">
                    {availCount} of {matchingUnits.length} Units
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="mb-2 text-[11px] font-semibold tracking-[0.18em] text-[#d9b97c] uppercase">
                Room-by-Room Schedule ({rooms.length} Zones)
              </div>
              <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                {rooms.map((rm) => {
                  const active = selectedRoomKey === rm.roomKey;
                  return (
                    <button
                      key={rm.id}
                      type="button"
                      onClick={() => setSelectedRoomKey(rm.roomKey)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition cursor-pointer",
                        active
                          ? "border-[#d9b97c]/65 bg-[#d9b97c]/15 text-[#f4efe6]"
                          : "border-white/10 bg-white/[0.03] text-[#f4efe6]/78 hover:border-white/25"
                      )}
                    >
                      <div>
                        <div className="font-semibold text-[#f4efe6]">{rm.name}</div>
                        <div className="text-[11px] text-[#f4efe6]/55">
                          {rm.dimensionsLabel || "Click zone on CAD or enter 3D to inspect"}
                        </div>
                      </div>
                      <Link
                        href={`/explorer?type=${activeType.code}&room=${rm.roomKey}`}
                        className="shrink-0 text-[11px] font-medium text-[#d9b97c] hover:underline"
                      >
                        3D View →
                      </Link>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3 border-t border-white/10 pt-5">
            <Link href={`/pre-book?type=${activeType.code}`} className="flex-1">
              <GlassButton variant="gold" className="w-full">
                <span>Pre-Book {formatApartmentBadge(activeType.code)}</span>
                <ArrowRight className="h-4 w-4" />
              </GlassButton>
            </Link>
            <Link href={`/explorer?type=${activeType.code}`} className="flex-1">
              <GlassButton variant="glass" className="w-full">
                <Layers className="h-4 w-4 text-[#d9b97c]" />
                <span>3D Cutaway</span>
              </GlassButton>
            </Link>
          </div>
        </GlassSurface>
      </div>
    </div>
  );
}
