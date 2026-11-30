"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Box,
  Compass,
  Eye,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Layers,
  Heart,
  ArrowUpRight,
  Sparkles,
  Check,
  Building2,
  Camera,
  Sun,
  Moon,
} from "lucide-react";
import { GlassBadge, GlassButton, GlassSurface } from "@/components/glass/LiquidGlass";
import { FloorPlanSvg } from "@/components/ui/FloorPlanSvg";
import {
  APARTMENT_3D_BLUEPRINTS,
  formatApartmentBadge,
  getFloorBand,
  TOWER_FLOORS,
} from "@/lib/three/layouts";
import { formatInrCompact, formatInrExact, cn } from "@/lib/utils";
import type {
  ApartmentCode,
  ApartmentType,
  ApartmentUnit,
  BuildingModelStyle,
  UserProfile,
} from "@/types/domain";
import type {
  CameraViewMode,
  MultiFloorFocus,
  StudioLightingMode,
} from "@/components/three/ApartmentDollhouseCanvas";

const ApartmentDollhouseCanvas = dynamic(
  () =>
    import("@/components/three/ApartmentDollhouseCanvas").then(
      (m) => m.ApartmentDollhouseCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center rounded-3xl bg-[#070b14] text-sm text-[#d9b97c]">
        Initializing 3D Architectural Engine...
      </div>
    ),
  }
);

const BuildingTowerCanvas = dynamic(
  () =>
    import("@/components/three/BuildingTowerCanvas").then(
      (m) => m.BuildingTowerCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center rounded-3xl bg-[#081326] text-sm text-[#d9b97c]">
        Initializing 24-Floor Skyline Tower...
      </div>
    ),
  }
);

export function ApartmentExplorerSuite({
  apartmentTypes,
  units,
  user,
  initialCode = "2BHK",
  initialFloor = 14,
  initialRoomKey = null,
  compact = false,
}: {
  apartmentTypes: ApartmentType[];
  units: ApartmentUnit[];
  user: UserProfile | null;
  initialCode?: string;
  initialFloor?: number;
  initialRoomKey?: string | null;
  compact?: boolean;
}) {
  const initialIndex = Math.max(
    0,
    apartmentTypes.findIndex((a) => a.code === initialCode)
  );
  const [selectedFloor, setSelectedFloor] = useState<number>(initialFloor);
  const [prevFloorProp, setPrevFloorProp] = useState<number>(initialFloor);
  const [prevCodeProp, setPrevCodeProp] = useState<string>(initialCode);
  const [prevRoomProp, setPrevRoomProp] = useState<string | null>(initialRoomKey);
  const [selectedTypeId, setSelectedTypeId] = useState<string>(
    apartmentTypes[initialIndex]?.id || apartmentTypes[0]?.id || ""
  );
  const [selectedRoomKey, setSelectedRoomKey] = useState<string | null>(initialRoomKey);
  const [stageMode, setStageMode] = useState<"tower" | "cutaway">("cutaway");
  const [viewMode, setViewMode] = useState<CameraViewMode>(
    initialRoomKey ? "room" : "perspective"
  );
  const [studioMood, setStudioMood] = useState<StudioLightingMode>("daylight");
  const [floorFocus, setFloorFocus] = useState<MultiFloorFocus>("all");
  const [showPhotoImmersion, setShowPhotoImmersion] = useState(false);
  const [transitionNonce, setTransitionNonce] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [panelTab, setPanelTab] = useState<"rooms" | "plan" | "inventory">("rooms");
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Synchronize floor/code/room changes pushed from parent Homepage selector
  if (
    initialFloor !== prevFloorProp ||
    initialCode !== prevCodeProp ||
    initialRoomKey !== prevRoomProp
  ) {
    setPrevFloorProp(initialFloor);
    setPrevCodeProp(initialCode);
    setPrevRoomProp(initialRoomKey);
    setSelectedFloor(initialFloor);
    const targetType =
      apartmentTypes.find((a) => a.code === initialCode) ||
      apartmentTypes.find((a) => a.code === getFloorBand(initialFloor).code);
    if (targetType) setSelectedTypeId(targetType.id);
    if (initialRoomKey) {
      setSelectedRoomKey(initialRoomKey);
      setViewMode("room");
    } else {
      setSelectedRoomKey(null);
      setViewMode("perspective");
    }
    setFloorFocus("all");
    setStageMode("cutaway");
    setShowPhotoImmersion(false);
    setTransitionNonce((n) => n + 1);
  }

  const activeType = useMemo(
    () => apartmentTypes.find((a) => a.id === selectedTypeId) || apartmentTypes[0],
    [apartmentTypes, selectedTypeId]
  );

  const activeBlueprint = activeType
    ? APARTMENT_3D_BLUEPRINTS[activeType.code] || APARTMENT_3D_BLUEPRINTS["2BHK"]
    : APARTMENT_3D_BLUEPRINTS["2BHK"];
  const isDuplex = Boolean(activeBlueprint.isMultiFloor);
  const buildingStyle: BuildingModelStyle =
    activeType?.code === "3BHK_DUPLEX"
      ? "villa-3bhk-2f"
      : activeType?.code === "4BHK_DUPLEX"
      ? "mansion-4bhk-2f"
      : "tower-24";

  const rooms = activeType?.rooms ?? [];
  const activeRoomIdx = rooms.findIndex((r) => r.roomKey === selectedRoomKey);
  const activeRoom = activeRoomIdx >= 0 ? rooms[activeRoomIdx] : null;

  const floorBand = getFloorBand(selectedFloor);
  const floorLabel = `Floor ${String(selectedFloor).padStart(2, "0")}`;

  const matchingUnits = useMemo(() => {
    const allForType = units.filter((u) => u.apartmentTypeId === activeType?.id);
    if (isDuplex) return allForType;
    const onFloor = allForType.filter((u) => u.floorNumberLabel === floorLabel);
    return onFloor.length ? [...onFloor, ...allForType.filter((u) => u.floorNumberLabel !== floorLabel)] : allForType;
  }, [units, activeType?.id, floorLabel, isDuplex]);

  function selectCategory(id: string) {
    const apt = apartmentTypes.find((a) => a.id === id);
    setSelectedTypeId(id);
    setSelectedRoomKey(null);
    setSelectedUnitId(null);
    setFloorFocus("all");
    setShowPhotoImmersion(false);
    setStageMode("cutaway");
    setViewMode("perspective");
    if (apt) {
      const firstFloor = TOWER_FLOORS.find((f) => f.code === apt.code);
      if (firstFloor) setSelectedFloor(firstFloor.floor);
    }
    setTransitionNonce((n) => n + 1);
  }

  function handleSelectFloorOnTower(floorNum: number) {
    setSelectedFloor(floorNum);
    if (!isDuplex) {
      const band = getFloorBand(floorNum);
      const matched = apartmentTypes.find((a) => a.code === band.code);
      if (matched) setSelectedTypeId(matched.id);
    } else {
      setFloorFocus(floorNum === 2 ? 2 : 1);
    }
    setSelectedRoomKey(null);
    setShowPhotoImmersion(false);
    setStageMode("cutaway");
    setViewMode("perspective");
    setTransitionNonce((n) => n + 1);
  }

  function handleSelectRoom(roomKey: string) {
    setSelectedRoomKey(roomKey);
    setFloorFocus("all");
    setStageMode("cutaway");
    setViewMode("room");
    setShowPhotoImmersion(false);
    setTransitionNonce((n) => n + 1);
  }

  function handleStepRoom(dir: -1 | 1) {
    if (!rooms.length) return;
    const nextIdx =
      activeRoomIdx < 0
        ? dir > 0
          ? 0
          : rooms.length - 1
        : (activeRoomIdx + dir + rooms.length) % rooms.length;
    handleSelectRoom(rooms[nextIdx].roomKey);
  }

  function handleResetCamera() {
    setSelectedRoomKey(null);
    setShowPhotoImmersion(false);
    setStageMode("cutaway");
    setViewMode("perspective");
    setTransitionNonce((n) => n + 1);
  }

  function handleTopDown() {
    setShowPhotoImmersion(false);
    setStageMode("cutaway");
    setViewMode("topdown");
    setTransitionNonce((n) => n + 1);
  }

  function handleInteriorZoom() {
    if (!activeRoom && rooms.length > 0) {
      setSelectedRoomKey(rooms[0].roomKey);
    }
    setShowPhotoImmersion(false);
    setStageMode("cutaway");
    setViewMode("interior");
    setTransitionNonce((n) => n + 1);
  }

  async function handleSaveResidence() {
    if (!user) {
      setSavedToast("Sign in via Account to bookmark residences to your portal.");
      setTimeout(() => setSavedToast(null), 3800);
      return;
    }
    if (!activeType) return;
    setSaving(true);
    try {
      const res = await fetch("/api/customer/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apartmentTypeId: activeType.id }),
      });
      const json = await res.json();
      setSavedToast(
        json.saved
          ? `${activeType.name} saved to your Customer Portal.`
          : `${activeType.name} removed from Saved Residences.`
      );
    } catch {
      setSavedToast("Could not update bookmark right now.");
    } finally {
      setSaving(false);
      setTimeout(() => setSavedToast(null), 3500);
    }
  }

  if (!activeType) return null;

  const prebookHref = selectedUnitId
    ? `/pre-book?type=${activeType.code}&unitId=${selectedUnitId}`
    : `/pre-book?type=${activeType.code}`;

  function handlePickBuildingStyle(nextStyle: BuildingModelStyle) {
    const codeMap: Record<BuildingModelStyle, ApartmentCode> = {
      "tower-24": "2BHK",
      "villa-3bhk-2f": "3BHK_DUPLEX",
      "mansion-4bhk-2f": "4BHK_DUPLEX",
    };
    const matched = apartmentTypes.find((a) => a.code === codeMap[nextStyle]);
    if (matched) setSelectedTypeId(matched.id);
    setSelectedRoomKey(null);
    setFloorFocus("all");
    setTransitionNonce((n) => n + 1);
  }

  return (
    <div className="space-y-6">
      {/* Liquid Glass Category & Building Residence Tabs */}
      <div className="flex flex-col gap-3">
        <div
          role="tablist"
          aria-label="Apartment and Two-Floor Villa Configurations"
          className="liquid-glass-pill grid grid-cols-2 gap-1.5 rounded-2xl p-1.5 sm:grid-cols-3 lg:flex lg:flex-wrap lg:rounded-full"
        >
          {apartmentTypes.map((apt) => {
            const isSelected = apt.id === activeType.id;
            const isDuplexApt = apt.code === "3BHK_DUPLEX" || apt.code === "4BHK_DUPLEX";
            return (
              <button
                key={apt.id}
                role="tab"
                aria-selected={isSelected}
                onClick={() => selectCategory(apt.id)}
                className={cn(
                  "rounded-xl px-3.5 py-2 text-left transition-all lg:rounded-full lg:px-4 cursor-pointer",
                  isSelected
                    ? "liquid-glass-gold-cta font-semibold text-[#090b10]"
                    : "text-[#f4efe6]/82 hover:bg-white/[0.08] hover:text-[#f4efe6]"
                )}
              >
                <div className="flex items-center justify-between gap-2.5">
                  <span className="text-xs font-bold tracking-wider uppercase whitespace-nowrap">
                    {formatApartmentBadge(apt.code)}
                  </span>
                  <span
                    className={cn(
                      "font-mono-num text-[11px] whitespace-nowrap",
                      isSelected ? "text-[#090b10]/90 font-semibold" : "text-[#d9b97c]"
                    )}
                  >
                    {formatInrCompact(apt.startingPriceInr)}
                    {isDuplexApt && !isSelected ? " ★" : ""}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <GlassBadge tone="champagne">
            <Sparkles className="h-3 w-3" />
            Starting {formatInrExact(activeType.startingPriceInr)}
          </GlassBadge>
          {isDuplex ? (
            <GlassBadge tone="emerald">
              <Building2 className="h-3 w-3" />
              {activeType.code === "3BHK_DUPLEX"
                ? "Two-Floor 3 BHK Villa (+₹85,00,000 Duplex Upgrade)"
                : "Two-Floor 4 BHK Mansion (+₹1,60,00,000 Duplex Upgrade)"}
            </GlassBadge>
          ) : (
            <GlassBadge tone="neutral">
              Level {String(selectedFloor).padStart(2, "0")} &bull; {floorBand.wingLabel}
            </GlassBadge>
          )}
        </div>
      </div>

      {savedToast && (
        <div className="liquid-glass rounded-2xl border-[#d9b97c]/40 px-4 py-3 text-xs text-[#ecd4a4]">
          {savedToast}
        </div>
      )}

      {/* Main Split Workspace: Interactive 3D Canvas + Liquid Glass Room/Unit Inspector */}
      <div className="grid gap-6 lg:grid-cols-12">
        <GlassSurface intensity="elevated" className="min-w-0 p-3 lg:col-span-7 xl:col-span-8">
          <div className={cn("relative w-full", compact ? "h-[490px] md:h-[580px]" : "h-[520px] md:h-[650px]")}>
            {stageMode === "tower" ? (
              <BuildingTowerCanvas
                buildingStyle={buildingStyle}
                selectedFloor={selectedFloor}
                onSelectFloor={setSelectedFloor}
                onEnterFloor={handleSelectFloorOnTower}
                onBuildingStyleChange={handlePickBuildingStyle}
              />
            ) : (
              <ApartmentDollhouseCanvas
                apartmentCode={activeType.code}
                modelConfig={activeType.model}
                selectedRoomKey={selectedRoomKey}
                viewMode={viewMode}
                transitionNonce={transitionNonce}
                autoRotate={autoRotate}
                studioMood={studioMood}
                floorFocus={floorFocus}
                onSelectRoom={handleSelectRoom}
              />
            )}

            {/* Photoreal Twilight Interior Immersion Overlay (Frames 9.1s - 12.8s) */}
            {showPhotoImmersion && activeRoom && (
              <div className="absolute inset-0 z-[9] overflow-hidden rounded-3xl bg-[#07090d]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeRoom.interiorImageUrl}
                  alt={activeRoom.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07090d]/85 via-transparent to-[#07090d]/55" />
              </div>
            )}

            {/* Top Floating Camera & Tower Morph Controls */}
            <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-wrap items-center justify-between gap-2">
              <div className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-full border border-white/20 bg-[#0b101b]/82 p-1 shadow-xl backdrop-blur-xl">
                <button
                  type="button"
                  onClick={() => {
                    setShowPhotoImmersion(false);
                    setStageMode("tower");
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition cursor-pointer",
                    stageMode === "tower"
                      ? "bg-[#d9b97c]/25 text-[#ecd4a4]"
                      : "text-[#f4efe6]/75 hover:text-[#f4efe6]"
                  )}
                >
                  <Building2 className="h-3.5 w-3.5" />
                  {isDuplex ? "2-Floor Villa" : "Building Tower"}
                </button>
                <button
                  type="button"
                  onClick={handleResetCamera}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition cursor-pointer",
                    stageMode === "cutaway" && viewMode === "perspective" && !selectedRoomKey && !showPhotoImmersion
                      ? "bg-[#d9b97c]/25 text-[#ecd4a4]"
                      : "text-[#f4efe6]/75 hover:text-[#f4efe6]"
                  )}
                >
                  <Box className="h-3.5 w-3.5" />
                  3D Cutaway
                </button>
                <button
                  type="button"
                  onClick={handleTopDown}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition cursor-pointer",
                    stageMode === "cutaway" && viewMode === "topdown"
                      ? "bg-[#d9b97c]/25 text-[#ecd4a4]"
                      : "text-[#f4efe6]/75 hover:text-[#f4efe6]"
                  )}
                >
                  <Compass className="h-3.5 w-3.5" />
                  Top-Down Plan
                </button>
                <button
                  type="button"
                  onClick={handleInteriorZoom}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition cursor-pointer",
                    stageMode === "cutaway" && viewMode === "interior" && !showPhotoImmersion
                      ? "bg-[#d9b97c]/25 text-[#ecd4a4]"
                      : "text-[#f4efe6]/75 hover:text-[#f4efe6]"
                  )}
                >
                  <Eye className="h-3.5 w-3.5" />
                  Inside Room
                </button>
              </div>

              <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
                {stageMode === "cutaway" && isDuplex && !showPhotoImmersion && (
                  <div className="flex items-center gap-1 rounded-full border border-white/20 bg-[#0b101b]/82 p-0.5 shadow-xl backdrop-blur-xl">
                    {(["all", 1, 2] as const).map((lvl) => (
                      <button
                        key={String(lvl)}
                        type="button"
                        onClick={() => {
                          setFloorFocus(lvl);
                          setSelectedRoomKey(null);
                          setViewMode("perspective");
                          setTransitionNonce((n) => n + 1);
                        }}
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[10px] font-semibold transition cursor-pointer",
                          floorFocus === lvl
                            ? "bg-[#d9b97c] text-[#090b10]"
                            : "text-[#f4efe6]/88 hover:text-white"
                        )}
                      >
                        {lvl === "all" ? "Both Floors" : `Level ${lvl}`}
                      </button>
                    ))}
                  </div>
                )}

                {activeRoom && (
                  <button
                    type="button"
                    onClick={() => setShowPhotoImmersion((v) => !v)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium shadow-xl backdrop-blur-xl transition cursor-pointer",
                      showPhotoImmersion
                        ? "liquid-glass-gold-cta font-semibold"
                        : "border-[#d9b97c]/45 bg-[#0b101b]/82 text-[#ecd4a4]"
                    )}
                  >
                    <Camera className="h-3.5 w-3.5" />
                    {showPhotoImmersion ? "Back to 3D Mesh" : "Photoreal View"}
                  </button>
                )}

                {stageMode === "cutaway" && !showPhotoImmersion && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setStudioMood((m) => (m === "daylight" ? "twilight" : "daylight"))
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#d9b97c]/45 bg-[#0b101b]/82 px-3 py-1.5 text-[11px] text-[#ecd4a4] shadow-xl backdrop-blur-xl cursor-pointer"
                      title="Toggle ArchViz Daylight vs Dark Twilight Studio"
                    >
                      {studioMood === "daylight" ? (
                        <>
                          <Sun className="h-3.5 w-3.5" />
                          ArchViz Day
                        </>
                      ) : (
                        <>
                          <Moon className="h-3.5 w-3.5" />
                          Twilight
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAutoRotate((r) => !r)}
                      className={cn(
                        "rounded-full border bg-[#0b101b]/82 px-3 py-1.5 text-[11px] shadow-xl backdrop-blur-xl transition cursor-pointer",
                        autoRotate ? "border-[#d9b97c]/45 text-[#ecd4a4]" : "border-white/20 text-[#f4efe6]/80"
                      )}
                    >
                      {autoRotate ? "Orbit: On" : "Orbit: Off"}
                    </button>
                    <button
                      type="button"
                      onClick={handleResetCamera}
                      aria-label="Reset camera"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#0b101b]/82 text-[#f4efe6]/90 shadow-xl backdrop-blur-xl hover:border-[#d9b97c]/50 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Bottom Selected Room HUD Bar */}
            <AnimatePresence mode="wait">
              {stageMode === "cutaway" && activeRoom ? (
                <motion.div
                  key={activeRoom.roomKey}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.24 }}
                  className="pointer-events-auto absolute inset-x-3 bottom-3 z-20"
                >
                  <div className="liquid-glass-elevated flex flex-col gap-3 rounded-2xl p-3.5 sm:flex-row sm:items-center sm:justify-between md:p-4">
                    <div className="flex items-center gap-3.5">
                      <button
                        type="button"
                        onClick={() => setShowPhotoImmersion((v) => !v)}
                        className="group relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-[#d9b97c]/40 cursor-pointer"
                        title="Toggle interior photograph view"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={activeRoom.interiorImageUrl}
                          alt={activeRoom.name}
                          className="h-full w-full object-cover transition group-hover:scale-105"
                        />
                        <span className="absolute inset-x-0 bottom-0 bg-black/70 py-0.5 text-[9px] text-[#ecd4a4] text-center">
                          {showPhotoImmersion ? "3D Mode" : "Expand"}
                        </span>
                      </button>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-display text-lg font-semibold text-[#f4efe6] md:text-xl">
                            {activeRoom.name}
                          </h4>
                          <span className="rounded-full border border-[#d9b97c]/35 bg-[#d9b97c]/12 px-2.5 py-0.5 text-[10px] tracking-wider text-[#ecd4a4] uppercase">
                            {activeRoom.dimensionsLabel
                              ? activeRoom.dimensionsLabel
                              : "Builder Specification"}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-[#f4efe6]/78">
                          {activeRoom.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
                      <button
                        type="button"
                        onClick={() => handleStepRoom(-1)}
                        aria-label="Previous room"
                        className="liquid-glass-pill flex h-9 w-9 items-center justify-center rounded-full hover:border-[#d9b97c]/50 cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleInteriorZoom}
                        className="liquid-glass-pill rounded-full px-3.5 py-2 text-xs font-medium text-[#ecd4a4] hover:border-[#d9b97c]/60 cursor-pointer"
                      >
                        Inside View
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStepRoom(1)}
                        aria-label="Next room"
                        className="liquid-glass-pill flex h-9 w-9 items-center justify-center rounded-full hover:border-[#d9b97c]/50 cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleResetCamera}
                        className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-2 text-xs text-[#f4efe6]/80 hover:text-white cursor-pointer"
                      >
                        Full View
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : stageMode === "cutaway" ? (
                <motion.div
                  key="hint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex items-center justify-between rounded-2xl border border-white/12 bg-black/72 px-4 py-2.5 text-xs text-[#f4efe6]/90 backdrop-blur-md"
                >
                  <span>
                    Click any 3D room to zoom inside &bull; Drag to rotate &bull; Pinch / Scroll to zoom
                  </span>
                  <span className="hidden font-mono-num text-[#ecd4a4] sm:inline">
                    {isDuplex ? "2-Floor Villa" : `Floor ${String(selectedFloor).padStart(2, "0")}`} &bull; {rooms.length} Rooms
                  </span>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </GlassSurface>

        {/* Right: Apartment Details, Interactive Room Selector, 2D Plan & Floor Units */}
        <GlassSurface intensity="medium" className="min-w-0 flex flex-col justify-between p-6 lg:col-span-5 xl:col-span-4">
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold tracking-[0.2em] text-[#d9b97c] uppercase">
                  {formatApartmentBadge(activeType.code)} &bull;{" "}
                  {isDuplex ? "2 Stacked Floors" : `Level ${String(selectedFloor).padStart(2, "0")}`}
                </div>
                <h3 className="font-display mt-1 text-3xl font-semibold text-[#f4efe6]">
                  {activeType.name}
                </h3>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveResidence}
                aria-label="Save Apartment"
                className="liquid-glass-pill flex h-10 w-10 items-center justify-center rounded-full text-[#ecd4a4] hover:border-[#d9b97c]/60 cursor-pointer"
              >
                <Heart className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-2xl border border-[#d9b97c]/25 bg-black/30 p-4">
              <div className="text-[11px] tracking-[0.16em] text-[#f4efe6]/55 uppercase">
                Indicative Starting Price
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span className="font-mono-num text-2xl font-semibold text-[#ecd4a4]">
                  {formatInrExact(activeType.startingPriceInr)}
                </span>
                <span className="font-mono-num text-xs text-[#f4efe6]/65">
                  ({formatInrCompact(activeType.startingPriceInr)})
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/10 pt-3 text-xs text-[#f4efe6]/75">
                <div>
                  <span className="text-[#f4efe6]/45">Rooms: </span>
                  <span>{rooms.length} Configured</span>
                </div>
                <div>
                  <span className="text-[#f4efe6]/45">Carpet: </span>
                  <span>{activeType.carpetAreaLabel || "Configurable"}</span>
                </div>
                <div>
                  <span className="text-[#f4efe6]/45">Baths / Decks: </span>
                  <span>
                    {activeType.bathroomsCount} Bath / {activeType.balconiesCount} Deck
                  </span>
                </div>
                <div>
                  <span className="text-[#f4efe6]/45">Token: </span>
                  <span className="font-mono-num text-[#d9b97c]">
                    {activeType.bookingAmountInr
                      ? formatInrExact(activeType.bookingAmountInr)
                      : "Configurable"}
                  </span>
                </div>
              </div>
            </div>

            {/* Sub-Tabs inside Specs Panel */}
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/10 bg-black/35 p-1">
              {(
                [
                  { id: "rooms", label: `Rooms (${rooms.length})` },
                  { id: "plan", label: "Floor Plan" },
                  { id: "inventory", label: "Floor Units" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPanelTab(tab.id)}
                  className={cn(
                    "rounded-xl py-2 text-xs font-medium transition cursor-pointer",
                    panelTab === tab.id
                      ? "bg-[#d9b97c]/20 text-[#ecd4a4]"
                      : "text-[#f4efe6]/65 hover:text-[#f4efe6]"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {panelTab === "rooms" && (
              <div className="max-h-[270px] space-y-2 overflow-y-auto pr-1">
                {rooms.map((room) => {
                  const selected = selectedRoomKey === room.roomKey;
                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => handleSelectRoom(room.roomKey)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition cursor-pointer",
                        selected
                          ? "border-[#d9b97c]/65 bg-[#d9b97c]/16 text-[#f4efe6]"
                          : "border-white/10 bg-white/[0.03] text-[#f4efe6]/80 hover:border-white/25 hover:bg-white/[0.06]"
                      )}
                    >
                      <div>
                        <div className="text-sm font-medium">{room.name}</div>
                        <div className="text-[11px] text-[#f4efe6]/52">
                          {room.dimensionsLabel || "View warm interior walkthrough"}
                        </div>
                      </div>
                      <span className="text-xs text-[#d9b97c]">
                        {selected ? <Check className="h-4 w-4" /> : "Enter →"}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {panelTab === "plan" && (
              <FloorPlanSvg
                code={activeType.code}
                rooms={rooms}
                selectedRoomKey={selectedRoomKey}
                onSelectRoom={handleSelectRoom}
                customFloorPlanUrl={activeType.floorPlanUrl}
              />
            )}

            {panelTab === "inventory" && (
              <div className="max-h-[270px] space-y-2 overflow-y-auto pr-1">
                {matchingUnits.slice(0, 12).map((u) => {
                  const isOnFloor = u.floorNumberLabel === floorLabel;
                  const picked = selectedUnitId === u.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      disabled={u.status !== "available"}
                      onClick={() => setSelectedUnitId(u.id)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-xs transition",
                        u.status !== "available"
                          ? "cursor-not-allowed border-white/5 bg-white/[0.015] opacity-55"
                          : "cursor-pointer",
                        picked
                          ? "border-[#d9b97c] bg-[#d9b97c]/16"
                          : isOnFloor
                          ? "border-[#d9b97c]/35 bg-[#d9b97c]/8"
                          : "border-white/10 bg-white/[0.03]"
                      )}
                    >
                      <div>
                        <div className="flex items-center gap-2 font-mono-num font-semibold text-[#f4efe6]">
                          <span>{u.unitCode}</span>
                          {isOnFloor && (
                            <span className="rounded bg-[#d9b97c]/20 px-1.5 py-0.5 text-[9px] text-[#ecd4a4]">
                              {u.floorNumberLabel}
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#f4efe6]/55">
                          {u.floorNumberLabel} &bull;{" "}
                          {formatInrExact(u.listedPriceInr ?? activeType.startingPriceInr)}
                        </div>
                      </div>
                      <GlassBadge
                        tone={
                          u.status === "available"
                            ? "emerald"
                            : u.status === "locked"
                            ? "amber"
                            : "rose"
                        }
                      >
                        {u.status}
                      </GlassBadge>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
            <Link
              href={prebookHref}
              className="liquid-glass-gold-cta flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold tracking-wider uppercase"
            >
              <span>
                Pre-Book {selectedUnitId ? "Selected Unit" : activeType.code}
              </span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link href={`/explorer?type=${activeType.code}&floor=${selectedFloor}`} className="block">
              <GlassButton variant="glass" className="w-full" size="md">
                <Layers className="h-4 w-4 text-[#d9b97c]" />
                <span>Open Full-Screen 3D Studio</span>
              </GlassButton>
            </Link>
          </div>
        </GlassSurface>
      </div>
    </div>
  );
}
