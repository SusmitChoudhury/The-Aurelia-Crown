"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  MapPin,
  ArrowRight,
  Calendar,
  Building2,
  MessageCircle,
  Sparkles,
  Expand,
  X,
  CheckCircle2,
  Compass,
  Box,
  CreditCard,
  LayoutDashboard,
  UserPlus,
  Layers,
} from "lucide-react";
import { GlassBadge, GlassButton, GlassSurface } from "@/components/glass/LiquidGlass";
import { ApartmentExplorerSuite } from "@/components/explorer/ApartmentExplorerSuite";
import { GlassEnquiryCard } from "@/components/forms/GlassEnquiryCard";
import { SiteVisitModal } from "@/components/forms/SiteVisitModal";
import { ZoomLink, usePageZoom } from "@/components/layout/PageTransitionProvider";
import {
  BUILDING_TYPOLOGIES,
  TOWER_FLOORS,
  formatApartmentBadge,
  getFloorBand,
} from "@/lib/three/layouts";
import { formatInrCompact, formatInrExact, cn } from "@/lib/utils";
import type {
  AmenityItem,
  ApartmentCode,
  ApartmentType,
  ApartmentUnit,
  BuildingModelStyle,
  GalleryImage,
  ProjectConfig,
  UserProfile,
} from "@/types/domain";

const BuildingTowerCanvas = dynamic(
  () =>
    import("@/components/three/BuildingTowerCanvas").then(
      (m) => m.BuildingTowerCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[430px] items-center justify-center rounded-3xl bg-[#081326] text-sm text-[#d9b97c] md:h-[510px]">
        Loading 24-Floor Skyline Tower...
      </div>
    ),
  }
);

export function LandingExperience({
  project,
  apartmentTypes,
  units,
  amenities,
  gallery,
  user,
}: {
  project: ProjectConfig;
  apartmentTypes: ApartmentType[];
  units: ApartmentUnit[];
  amenities: AmenityItem[];
  gallery: GalleryImage[];
  user: UserProfile | null;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { zoomIntoSection } = usePageZoom();
  const [heroZooming, setHeroZooming] = useState(false);
  const [visitOpen, setVisitOpen] = useState(false);
  const [buildingStyle, setBuildingStyle] = useState<BuildingModelStyle>("tower-24");
  const [selectedFloor, setSelectedFloor] = useState<number>(14);
  const [explorerRoomKey, setExplorerRoomKey] = useState<string | null>(null);
  const [selectedAmenityCat, setSelectedAmenityCat] = useState<string>(
    amenities[0]?.id || ""
  );
  const [galleryFilter, setGalleryFilter] = useState<string>("all");
  const [lightboxImage, setLightboxImage] = useState<GalleryImage | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-stagger",
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform",
        }
      );

      gsap.to(".hero-backdrop-img", {
        yPercent: 10,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero-section",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const isDuplexBuilding = buildingStyle !== "tower-24";
  const floorBand = getFloorBand(selectedFloor);
  const activeCode: ApartmentCode =
    buildingStyle === "villa-3bhk-2f"
      ? "3BHK_DUPLEX"
      : buildingStyle === "mansion-4bhk-2f"
      ? "4BHK_DUPLEX"
      : floorBand.code;

  const floorAptType = useMemo(
    () => apartmentTypes.find((a) => a.code === activeCode) || apartmentTypes[0],
    [apartmentTypes, activeCode]
  );

  const floorUnits = useMemo(() => {
    if (isDuplexBuilding && floorAptType) {
      return units.filter((u) => u.apartmentTypeId === floorAptType.id);
    }
    const label = `Floor ${String(selectedFloor).padStart(2, "0")}`;
    return units.filter((u) => u.floorNumberLabel === label);
  }, [units, selectedFloor, isDuplexBuilding, floorAptType]);

  const activeAmenity = useMemo(
    () => amenities.find((a) => a.id === selectedAmenityCat) || amenities[0],
    [amenities, selectedAmenityCat]
  );

  const filteredGallery = useMemo(() => {
    if (galleryFilter === "all") return gallery;
    return gallery.filter((g) => g.category === galleryFilter);
  }, [gallery, galleryFilter]);

  function handleEnterMainHall() {
    setHeroZooming(true);
    zoomIntoSection("main-hall", {
      imageUrl: "/images/arrival-lobby.jpg",
      label: "Entering Grand Main Hall",
    });
    window.setTimeout(() => setHeroZooming(false), 680);
  }

  function jumpToFloorRoom(roomKey: string | null) {
    setExplorerRoomKey(roomKey);
    const el = document.getElementById("residences");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div ref={rootRef} className="relative">
      {/* ================================================================
       * A. UNOBSTRUCTED ARCHITECTURAL ARRIVAL HERO (Minimalist First Screen)
       * ==============================================================*/}
      <section className="hero-section relative flex min-h-screen items-end overflow-hidden pb-16 pt-28 md:pb-24 md:pt-32">
        <div className="absolute inset-0 z-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-tower.jpg"
            alt={project.projectName}
            className={cn(
              "hero-backdrop-img h-[112%] w-full object-cover object-center transition-transform duration-700 ease-out",
              heroZooming ? "scale-125 opacity-100" : "scale-100 opacity-90"
            )}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07090d] via-[#07090d]/35 to-[#07090d]/45" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#07090d]/80 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 md:px-8">
          <div className="max-w-2xl space-y-5">
            <div className="hero-stagger flex flex-wrap items-center gap-2.5">
              <GlassBadge tone="champagne">
                <Sparkles className="h-3 w-3" />
                {project.builderName}
              </GlassBadge>
              <GlassBadge tone="neutral">
                <MapPin className="h-3 w-3 text-[#d9b97c]" />
                {project.locationLabel}
              </GlassBadge>
            </div>

            <h1 className="hero-stagger font-display text-5xl leading-[1.02] font-semibold tracking-tight text-[#f4efe6] sm:text-6xl lg:text-7xl">
              {project.projectName}
            </h1>

            <p className="hero-stagger max-w-lg text-sm leading-relaxed text-[#f4efe6]/85 md:text-base">
              Evening waterfront residences, two-floor villas &amp; interactive 3D architecture.
            </p>

            <div className="hero-stagger flex flex-wrap items-center gap-3 pt-2">
              <GlassButton
                variant="gold"
                size="lg"
                onClick={handleEnterMainHall}
              >
                <span>Enter Main Hall</span>
                <ArrowRight className="h-4 w-4" />
              </GlassButton>
              <ZoomLink
                href="/explorer"
                imageUrl="/images/living-penthouse.jpg"
                label="Interactive 3D Studio"
              >
                <GlassButton variant="glass" size="lg">
                  <Box className="h-4 w-4 text-[#d9b97c]" />
                  <span>Explore 3D</span>
                </GlassButton>
              </ZoomLink>
              <ZoomLink
                href="/residences"
                imageUrl="/images/warm-living.jpg"
                label="Residences & CAD"
              >
                <GlassButton variant="glass" size="lg">
                  <Layers className="h-4 w-4 text-[#d9b97c]" />
                  <span>Residences</span>
                </GlassButton>
              </ZoomLink>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
       * B. GRAND MAIN HALL CONCIERGE AREA (Every Essential Detail + Picture Zoom Portals)
       * ==============================================================*/}
      <section
        id="main-hall"
        className="relative scroll-mt-20 overflow-hidden border-y border-white/10 py-16 md:py-20"
      >
        {/* Subtle Grand Hall Arrival Lobby Backdrop */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/arrival-lobby.jpg"
            alt="Grand Main Arrival Hall"
            className="h-full w-full object-cover object-center opacity-22"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#07090d] via-[#07090d]/82 to-[#07090d]" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl space-y-12 px-4 md:px-8">
          {/* Main Hall Concierge + Verified Address + Consultation Desk */}
          <div className="grid items-start gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div>
                <div className="text-xs font-semibold tracking-[0.22em] text-[#d9b97c] uppercase">
                  Grand Arrival Main Hall &amp; Reception
                </div>
                <h2 className="font-display mt-2 text-4xl font-semibold text-[#f4efe6] md:text-5xl">
                  Welcome to {project.projectName}
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#f4efe6]/76">
                  {project.tagline}
                </p>
              </div>

              {project.address && (
                <GlassSurface intensity="medium" className="p-4 md:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#d9b97c]" />
                      <div>
                        <div className="text-[10px] font-semibold tracking-[0.18em] text-[#d9b97c] uppercase">
                          Verified Sales Gallery &amp; Site Address
                        </div>
                        <p className="mt-1 text-sm text-[#f4efe6]">{project.address}</p>
                        <p className="mt-1 font-mono-num text-xs text-[#ecd4a4]">
                          {project.contactEmail}
                        </p>
                      </div>
                    </div>
                    <GlassButton variant="glass" size="sm" onClick={() => setVisitOpen(true)}>
                      <Calendar className="h-3.5 w-3.5 text-[#d9b97c]" />
                      <span>Book Site Visit</span>
                    </GlassButton>
                  </div>
                </GlassSurface>
              )}

              {/* All 6 Residence Starting Prices Strip */}
              <div>
                <div className="mb-3 flex items-center justify-between text-[11px] font-semibold tracking-[0.18em] text-[#d9b97c] uppercase">
                  <span>Indicative Residence Pricing (Click to Preview in 3D)</span>
                  <span className="text-[#f4efe6]/55">Simplex + Two-Floor Villas</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {apartmentTypes.map((apt) => {
                    const targetFloor =
                      TOWER_FLOORS.find((f) => f.code === apt.code)?.floor ?? 14;
                    const isDuplex =
                      apt.code === "3BHK_DUPLEX" || apt.code === "4BHK_DUPLEX";
                    return (
                      <button
                        key={apt.id}
                        type="button"
                        onClick={() => {
                          if (apt.code === "3BHK_DUPLEX") {
                            setBuildingStyle("villa-3bhk-2f");
                          } else if (apt.code === "4BHK_DUPLEX") {
                            setBuildingStyle("mansion-4bhk-2f");
                          } else {
                            setBuildingStyle("tower-24");
                            setSelectedFloor(targetFloor);
                          }
                          jumpToFloorRoom(null);
                        }}
                        className={cn(
                          "liquid-glass rounded-2xl p-3.5 text-left transition hover:border-[#d9b97c]/65 cursor-pointer",
                          isDuplex && "border-[#d9b97c]/35 bg-[#d9b97c]/[0.06]"
                        )}
                      >
                        <div className="flex items-center justify-between gap-1 text-[10px] font-semibold tracking-[0.16em] text-[#d9b97c] uppercase">
                          <span>{formatApartmentBadge(apt.code)}</span>
                          {isDuplex && (
                            <span className="rounded-full bg-[#d9b97c]/20 px-1.5 py-0.5 text-[9px] text-[#ecd4a4]">
                              {apt.code === "3BHK_DUPLEX" ? "+₹85L" : "+₹1.6Cr"}
                            </span>
                          )}
                        </div>
                        <div className="font-mono-num mt-1 text-sm font-semibold text-[#f4efe6] sm:text-base">
                          {formatInrCompact(apt.startingPriceInr)}
                        </div>
                        <div className="font-mono-num text-[10px] text-[#f4efe6]/55">
                          {formatInrExact(apt.startingPriceInr)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <GlassEnquiryCard
                apartmentTypes={apartmentTypes}
                sourcePage="main-hall-concierge"
              />
            </div>
          </div>

          {/* Interactive Picture-Zoom Page Portals inside Main Hall */}
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold tracking-[0.22em] text-[#d9b97c] uppercase">
                Main Hall Portals &bull; Click Picture to Zoom In
              </div>
              <span className="text-xs text-[#f4efe6]/55">
                Seamless visual entry to every destination
              </span>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: "Residences & CAD Blueprints",
                  desc: "Compare 1–4 BHK + 2-Floor Villas & engineering drawings",
                  href: "/residences",
                  img: "/images/warm-living.jpg",
                  icon: Layers,
                },
                {
                  title: "3D Tower & Villa Studio",
                  desc: "Rotate 24-story tower, 2-floor villas & walk inside rooms",
                  href: "/explorer",
                  img: "/images/living-penthouse.jpg",
                  icon: Box,
                },
                {
                  title: "Amenities & Specs",
                  desc: "Clubhouse, infinity pool, gym & stone specifications",
                  href: "/amenities",
                  img: "/images/amenities-club.jpg",
                  icon: Building2,
                },
                {
                  title: "Architecture Gallery",
                  desc: "Exterior twilight renders & curated interiors",
                  href: "/gallery",
                  img: "/images/master-suite.jpg",
                  icon: Sparkles,
                },
                {
                  title: "Address & Site Visit",
                  desc: "Full gallery address, connectivity & schedule tour",
                  href: "/location",
                  img: "/images/sky-gardens.jpg",
                  icon: MapPin,
                },
                {
                  title: "Online Pre-Booking",
                  desc: "Lock residence unit & download PDF receipt + terms",
                  href: "/pre-book",
                  img: "/images/arrival-lobby.jpg",
                  icon: CreditCard,
                },
                {
                  title: "Customer Portal",
                  desc: "Verified bookings, PDF invoices & saved units",
                  href: user ? "/dashboard" : "/auth/login",
                  img: "/images/kitchen-dining.jpg",
                  icon: LayoutDashboard,
                },
                {
                  title: "Create Priority Account",
                  desc: "Register or sign in for unit lock checkout",
                  href: "/auth/register",
                  img: "/images/wellness-gym.jpg",
                  icon: UserPlus,
                },
              ].map((dest) => {
                const Icon = dest.icon;
                return (
                  <ZoomLink
                    key={dest.title}
                    href={dest.href}
                    imageUrl={dest.img}
                    label={dest.title}
                    className="liquid-glass group relative flex flex-col justify-between overflow-hidden rounded-2xl p-4 transition hover:-translate-y-0.5 hover:border-[#d9b97c]/65"
                  >
                    {/* Subtle Hover-Zoom Photo Preview inside Card */}
                    <div className="relative mb-3 h-28 w-full overflow-hidden rounded-xl border border-white/10">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={dest.img}
                        alt={dest.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                      <div className="absolute bottom-2 left-2 flex h-7 w-7 items-center justify-center rounded-lg border border-[#d9b97c]/40 bg-black/65 text-[#ecd4a4] backdrop-blur-md">
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <ArrowRight className="absolute bottom-2.5 right-2.5 h-3.5 w-3.5 text-[#ecd4a4] transition group-hover:translate-x-0.5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#f4efe6]">
                        {dest.title}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#f4efe6]/62">
                        {dest.desc}
                      </div>
                    </div>
                  </ZoomLink>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
       * B. INTERACTIVE BUILDINGS (TOWER + 2-FLOOR VILLAS & MANSIONS)
       * ==============================================================*/}
      <section id="overview" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 md:px-8">
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="text-xs font-semibold tracking-[0.22em] text-[#d9b97c] uppercase">
              Interactive 3D Architecture &amp; Building Selector
            </div>
            <h2 className="font-display mt-2 text-4xl font-semibold text-[#f4efe6] md:text-5xl">
              Explore Sky Tower &amp; Two-Floor Villas
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[#f4efe6]/70 md:text-sm">
            Switch between the 24-story Flagship Tower and Two-Floor 3 BHK / 4 BHK Duplex courtyard buildings with extra premium upgrades, select any level, and zoom directly into rooms.
          </p>
        </div>

        {/* Building Archetype Selector Cards */}
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          {BUILDING_TYPOLOGIES.map((typ) => {
            const active = buildingStyle === typ.id;
            return (
              <button
                key={typ.id}
                type="button"
                onClick={() => {
                  setBuildingStyle(typ.id);
                  setExplorerRoomKey(null);
                }}
                className={cn(
                  "rounded-2xl border p-4 text-left transition cursor-pointer",
                  active
                    ? "border-[#e8cfa0] bg-[#d9b97c]/15 shadow-lg"
                    : "liquid-glass border-white/10 hover:border-[#d9b97c]/45"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-wider text-[#ecd4a4] uppercase">
                    {typ.badge}
                  </span>
                  <span className="font-mono-num text-[11px] text-[#f4efe6]/60">
                    {typ.floorsCount} {typ.floorsCount === 24 ? "Floors" : "Levels"}
                  </span>
                </div>
                <div className="font-display mt-1 text-xl font-semibold text-[#f4efe6]">
                  {typ.title}
                </div>
                <div className="mt-1 text-xs text-[#f4efe6]/68">{typ.subtitle}</div>
                <div className="mt-2 font-mono-num text-[11px] font-medium text-[#d9b97c]">
                  {typ.extraPriceNote}
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid items-stretch gap-6 lg:grid-cols-12">
          {/* Left: Photoreal Articulated 3D Tower OR Two-Floor Courtyard Building */}
          <GlassSurface intensity="elevated" className="p-4 lg:col-span-6">
            <BuildingTowerCanvas
              buildingStyle={buildingStyle}
              selectedFloor={selectedFloor}
              onSelectFloor={setSelectedFloor}
              onEnterFloor={(fl) => {
                if (!isDuplexBuilding) setSelectedFloor(fl);
                setExplorerRoomKey(null);
              }}
              onBuildingStyleChange={(next) => {
                setBuildingStyle(next);
                setExplorerRoomKey(null);
              }}
            />
          </GlassSurface>

          {/* Right: Floor Scrubber (24 Floors or Two-Floor Villa) + Room & Unit Controls */}
          <GlassSurface intensity="medium" className="flex flex-col justify-between p-6 lg:col-span-6">
            <div className="space-y-5">
              {isDuplexBuilding ? (
                <div>
                  <div className="mb-2.5 flex items-center justify-between text-[11px] font-semibold tracking-[0.18em] text-[#d9b97c] uppercase">
                    <span>Two-Floor Architecture Levels</span>
                    <span>Ground L1 + Upper L2</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-[#d9b97c]/45 bg-[#d9b97c]/12 px-4 py-3 text-xs">
                      <div className="font-mono-num font-bold text-[#ecd4a4]">
                        LEVEL 1 &bull; COURTYARD &amp; ENTERTAINING
                      </div>
                      <div className="mt-1 text-[11px] text-[#f4efe6]/75">
                        Salon, Dining Hall, Waterfall Island Kitchen, Guest Suite &amp; Courtyard
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#d9b97c]/45 bg-[#d9b97c]/12 px-4 py-3 text-xs">
                      <div className="font-mono-num font-bold text-[#ecd4a4]">
                        LEVEL 2 &bull; PRIVATE SKY SUITES
                      </div>
                      <div className="mt-1 text-[11px] text-[#f4efe6]/75">
                        Master Wing, Upper Suites, Family Lounge, Spa Tub &amp; Sky Terrace
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="mb-2.5 flex items-center justify-between text-[11px] font-semibold tracking-[0.18em] text-[#d9b97c] uppercase">
                    <span>All 24 Residential Levels</span>
                    <span>Selected: Level {String(selectedFloor).padStart(2, "0")}</span>
                  </div>
                  <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8">
                    {TOWER_FLOORS.slice()
                      .reverse()
                      .map((fl) => {
                        const active = fl.floor === selectedFloor;
                        return (
                          <button
                            key={fl.floor}
                            type="button"
                            onClick={() => setSelectedFloor(fl.floor)}
                            className={cn(
                              "rounded-xl border py-2 text-center text-xs font-mono-num transition cursor-pointer",
                              active
                                ? "liquid-glass-gold-cta font-bold text-[#090b10]"
                                : "border-white/10 bg-white/[0.03] text-[#f4efe6]/78 hover:border-[#d9b97c]/45 hover:text-white"
                            )}
                          >
                            F{String(fl.floor).padStart(2, "0")}
                          </button>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* Active Floor / Villa Summary Card */}
              <div className="rounded-2xl border border-[#d9b97c]/30 bg-black/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.18em] text-[#d9b97c]">
                      {isDuplexBuilding
                        ? "Independent 2-Story Courtyard Building"
                        : `Floor ${String(selectedFloor).padStart(2, "0")} • ${floorBand.elevationLabel}`}
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-[#f4efe6]">
                      {floorAptType?.name} ({formatApartmentBadge(activeCode)})
                    </h3>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase tracking-wider text-[#f4efe6]/55">
                      Starting Price
                    </div>
                    <div className="font-mono-num text-xl font-semibold text-[#ecd4a4]">
                      {formatInrExact(floorAptType?.startingPriceInr)}
                    </div>
                  </div>
                </div>

                {/* Units on selected floor / villa */}
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {floorUnits.map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-mono-num font-semibold text-[#f4efe6]">
                          {u.unitCode}
                        </span>
                        <div className="text-[10px] text-[#f4efe6]/55">
                          {formatInrExact(u.listedPriceInr ?? floorAptType?.startingPriceInr)}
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
                    </div>
                  ))}
                </div>
              </div>

              {/* Selectable Rooms on Active Floor / Two-Floor Building */}
              <div>
                <div className="mb-2 text-[11px] font-semibold tracking-[0.18em] text-[#d9b97c] uppercase">
                  {isDuplexBuilding
                    ? `All ${(floorAptType?.rooms ?? []).length} Rooms Across Level 1 & Level 2 — Click to Enter 3D`
                    : `Rooms on Level ${String(selectedFloor).padStart(2, "0")} — Click to Zoom Inside 3D`}
                </div>
                <div className="flex flex-wrap gap-2">
                  {(floorAptType?.rooms ?? []).map((rm) => (
                    <button
                      key={rm.id}
                      type="button"
                      onClick={() => jumpToFloorRoom(rm.roomKey)}
                      className="liquid-glass-pill rounded-full px-3.5 py-2 text-xs font-medium text-[#f4efe6]/90 hover:border-[#d9b97c]/60 hover:text-[#ecd4a4] cursor-pointer"
                    >
                      {rm.name} →
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-white/10 pt-4">
              <GlassButton
                variant="gold"
                className="flex-1"
                onClick={() => jumpToFloorRoom(null)}
              >
                <Compass className="h-4 w-4" />
                <span>
                  {isDuplexBuilding
                    ? `Open 2-Floor ${activeCode === "3BHK_DUPLEX" ? "3 BHK" : "4 BHK"} 3D Cutaway`
                    : `Open Level ${String(selectedFloor).padStart(2, "0")} 3D Cutaway`}
                </span>
              </GlassButton>
              <Link href={`/pre-book?type=${activeCode}`} className="flex-1">
                <GlassButton variant="glass" className="w-full">
                  <span>
                    {isDuplexBuilding
                      ? `Reserve ${activeCode === "3BHK_DUPLEX" ? "2-Floor Villa" : "2-Floor Mansion"}`
                      : `Reserve on Floor ${String(selectedFloor).padStart(2, "0")}`}
                  </span>
                </GlassButton>
              </Link>
            </div>
          </GlassSurface>
        </div>
      </section>

      {/* ================================================================
       * C. BRIGHT ARCHVIZ 3D APARTMENT & TWO-FLOOR CUTAWAY EXPLORER
       * ==============================================================*/}
      <section id="residences" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 md:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="text-xs font-semibold tracking-[0.22em] text-[#d9b97c] uppercase">
              Interactive 3D Dollhouse &amp; Room Tour
            </div>
            <h2 className="font-display mt-2 text-4xl font-semibold text-[#f4efe6] md:text-5xl">
              Explore Photoreal 3D Interiors
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[#f4efe6]/68 md:text-sm">
            Switch between Sky Tower residences (`1 BHK`–`4 BHK`) and Two-Floor Villas (`3 BHK · 2F` &amp; `4 BHK · 2F`), slice Level 1 or Level 2, tap rooms to walk inside, and reserve online.
          </p>
        </div>

        <ApartmentExplorerSuite
          apartmentTypes={apartmentTypes}
          units={units}
          user={user}
          initialCode={activeCode}
          initialFloor={selectedFloor}
          initialRoomKey={explorerRoomKey}
          compact
        />
      </section>

      {/* ================================================================
       * D. AMENITIES AND INFRASTRUCTURE
       * ==============================================================*/}
      <section id="amenities" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 md:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="text-xs font-semibold tracking-[0.22em] text-[#d9b97c] uppercase">
              Curated Infrastructure
            </div>
            <h2 className="font-display mt-2 text-4xl font-semibold text-[#f4efe6] md:text-5xl">
              Amenities &amp; Private Grounds
            </h2>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {amenities.map((a) => {
            const active = activeAmenity?.id === a.id;
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => setSelectedAmenityCat(a.id)}
                className={cn(
                  "rounded-full px-5 py-2.5 text-xs font-medium tracking-wider uppercase transition cursor-pointer",
                  active
                    ? "liquid-glass-gold-cta font-semibold"
                    : "liquid-glass-pill text-[#f4efe6]/80 hover:border-[#d9b97c]/45"
                )}
              >
                {a.title}
              </button>
            );
          })}
        </div>

        {activeAmenity && (
          <GlassSurface intensity="elevated" className="overflow-hidden p-4 md:p-6">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="overflow-hidden rounded-2xl border border-white/10 lg:col-span-7">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeAmenity.imageUrl || "/images/amenities-club.jpg"}
                  alt={activeAmenity.title}
                  className="h-[300px] w-full object-cover transition duration-500 hover:scale-[1.02] md:h-[400px]"
                />
              </div>
              <div className="space-y-4 lg:col-span-5">
                <GlassBadge tone="champagne">Signature Amenity Suite</GlassBadge>
                <h3 className="font-display text-3xl font-semibold text-[#f4efe6] md:text-4xl">
                  {activeAmenity.title}
                </h3>
                <p className="text-sm font-medium text-[#d9b97c]">
                  {activeAmenity.subtitle}
                </p>
                <p className="text-sm leading-relaxed text-[#f4efe6]/75">
                  {activeAmenity.description}
                </p>
                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  {amenities.map((other) => (
                    <button
                      key={other.id}
                      type="button"
                      onClick={() => setSelectedAmenityCat(other.id)}
                      className={cn(
                        "flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition cursor-pointer",
                        other.id === activeAmenity.id
                          ? "border-[#d9b97c]/60 bg-[#d9b97c]/12 text-[#ecd4a4]"
                          : "border-white/10 bg-white/[0.03] text-[#f4efe6]/65 hover:text-white"
                      )}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#d9b97c]" />
                      <span className="truncate">{other.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </GlassSurface>
        )}
      </section>

      {/* ================================================================
       * E. GALLERY (Exterior, Interiors, Amenities, Lifestyle)
       * ==============================================================*/}
      <section id="gallery" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 md:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="text-xs font-semibold tracking-[0.22em] text-[#d9b97c] uppercase">
              Visual Study
            </div>
            <h2 className="font-display mt-2 text-4xl font-semibold text-[#f4efe6] md:text-5xl">
              Architecture &amp; Lifestyle Gallery
            </h2>
          </div>

          <div className="liquid-glass-pill inline-flex flex-wrap gap-1 rounded-full p-1">
            {[
              { id: "all", label: "All" },
              { id: "exterior", label: "Exterior" },
              { id: "interior", label: "Interiors" },
              { id: "amenity", label: "Amenities" },
              { id: "lifestyle", label: "Lifestyle" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setGalleryFilter(tab.id)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-medium transition cursor-pointer",
                  galleryFilter === tab.id
                    ? "bg-[#d9b97c]/25 text-[#ecd4a4]"
                    : "text-[#f4efe6]/70 hover:text-white"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredGallery.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxImage(item)}
              className="liquid-glass group relative overflow-hidden rounded-3xl p-2 text-left transition hover:-translate-y-1 hover:border-[#d9b97c]/50 cursor-pointer"
            >
              <div className="relative h-56 overflow-hidden rounded-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/55 text-[#f4efe6] opacity-0 backdrop-blur-md transition group-hover:opacity-100">
                  <Expand className="h-3.5 w-3.5" />
                </span>
                <div className="absolute bottom-3 left-3 right-3">
                  <div className="text-[10px] tracking-[0.18em] text-[#d9b97c] uppercase">
                    {item.category}
                  </div>
                  <div className="font-display text-lg font-semibold text-[#f4efe6]">
                    {item.title}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* ================================================================
       * F. LOCATION & CONNECTIVITY
       * ==============================================================*/}
      <section id="location" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 md:px-8">
        <GlassSurface intensity="medium" className="p-6 md:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <div className="text-xs font-semibold tracking-[0.22em] text-[#d9b97c] uppercase">
                Verified Site Context
              </div>
              <h2 className="font-display text-4xl font-semibold text-[#f4efe6]">
                {project.locationLabel}
              </h2>
              <p className="text-sm text-[#f4efe6]/74">
                {project.address}
              </p>

              <div className="space-y-3">
                {project.connectivity.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-white/10 bg-black/30 p-4"
                  >
                    <div className="text-xs font-semibold text-[#ecd4a4]">
                      {item.label}
                    </div>
                    <div className="mt-1 text-xs text-[#f4efe6]/70">
                      {item.detail}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative overflow-hidden rounded-3xl border border-[#d9b97c]/25 bg-[#090d16] p-6">
                <div className="mb-3 flex items-center justify-between text-xs text-[#d9b97c]">
                  <span className="flex items-center gap-2 uppercase tracking-[0.16em]">
                    <Building2 className="h-4 w-4" />
                    Architectural Location Radar
                  </span>
                </div>
                <svg viewBox="0 0 640 320" className="w-full h-64 rounded-2xl bg-[#07090f]">
                  <g stroke="rgba(255,255,255,0.06)" strokeWidth="1">
                    <line x1="0" y1="70" x2="640" y2="70" />
                    <line x1="0" y1="160" x2="640" y2="160" />
                    <line x1="0" y1="250" x2="640" y2="250" />
                    <line x1="120" y1="0" x2="120" y2="320" />
                    <line x1="320" y1="0" x2="320" y2="320" />
                    <line x1="500" y1="0" x2="500" y2="320" />
                  </g>
                  <path
                    d="M20 265 Q 190 190 320 160 T 620 65"
                    fill="none"
                    stroke="rgba(217,185,124,0.38)"
                    strokeWidth="3"
                  />
                  <circle cx="320" cy="160" r="120" fill="none" stroke="rgba(217,185,124,0.14)" strokeDasharray="4 4" />
                  <circle cx="320" cy="160" r="72" fill="none" stroke="rgba(217,185,124,0.24)" />
                  <circle cx="320" cy="160" r="18" fill="rgba(217,185,124,0.22)" />
                  <circle cx="320" cy="160" r="7" fill="#ecd4a4" />
                  <text x="320" y="198" textAnchor="middle" fill="#ecd4a4" fontSize="13" fontWeight="600">
                    {project.projectName}
                  </text>
                  <text x="320" y="216" textAnchor="middle" fill="rgba(244,239,230,0.6)" fontSize="10">
                    {project.locationLabel}
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </GlassSurface>
      </section>

      {/* ================================================================
       * G. CONTACT, WHATSAPP & SITE VISIT DESK
       * ==============================================================*/}
      <section id="contact" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 md:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-between space-y-6 lg:col-span-6">
            <div>
              <div className="text-xs font-semibold tracking-[0.22em] text-[#d9b97c] uppercase">
                Sales &amp; Pre-Booking Support
              </div>
              <h2 className="font-display mt-2 text-4xl font-semibold text-[#f4efe6] md:text-5xl">
                Connect with Private Advisors
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#f4efe6]/74">
                Schedule an architectural lounge tour, customize your floor inquiry, or reserve a unit directly through our online pre-booking checkout.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="liquid-glass flex items-start gap-4 rounded-2xl p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#d9b97c]/35 bg-[#d9b97c]/15 text-[#ecd4a4]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#f4efe6]">
                    Sales Gallery &amp; Site Address
                  </div>
                  <div className="mt-1 text-xs leading-relaxed text-[#f4efe6]/72">
                    {project.address || project.locationLabel}
                  </div>
                </div>
              </div>

              <a
                href={`mailto:${project.contactEmail}`}
                className="liquid-glass flex items-start gap-4 rounded-2xl p-5 transition hover:border-[#d9b97c]/55"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#f4efe6]">
                    Advisory Concierge Desk
                  </div>
                  <div className="mt-1 font-mono-num text-xs text-[#ecd4a4]">
                    {project.contactEmail}
                  </div>
                  {project.contactPhone && (
                    <div className="mt-0.5 font-mono-num text-[11px] text-[#f4efe6]/65">
                      {project.contactPhone}
                    </div>
                  )}
                </div>
              </a>
            </div>

            <div className="flex flex-wrap gap-3">
              <GlassButton variant="gold" size="lg" onClick={() => setVisitOpen(true)}>
                <Calendar className="h-4 w-4" />
                <span>Book Private Site Visit</span>
              </GlassButton>
              <Link href="/pre-book">
                <GlassButton variant="glass" size="lg">
                  <span>Start Online Pre-Booking →</span>
                </GlassButton>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <GlassEnquiryCard
              apartmentTypes={apartmentTypes}
              sourcePage="contact-section"
              title="Callback & Brochure Request"
              subtitle="Logged directly to our advisory concierge desk."
            />
          </div>
        </div>
      </section>

      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-[85] flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass-elevated relative w-full max-w-4xl overflow-hidden rounded-3xl p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Close image preview"
              className="liquid-glass-pill absolute right-6 top-6 z-10 flex h-10 w-10 items-center justify-center rounded-full text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxImage.imageUrl}
              alt={lightboxImage.title}
              className="max-h-[75vh] w-full rounded-2xl object-cover"
            />
            <div className="px-2 pt-4">
              <div className="text-[11px] uppercase tracking-[0.18em] text-[#d9b97c]">
                {lightboxImage.category}
              </div>
              <h4 className="font-display text-2xl font-semibold text-[#f4efe6]">
                {lightboxImage.title}
              </h4>
              <p className="mt-1 text-sm text-[#f4efe6]/75">{lightboxImage.caption}</p>
            </div>
          </div>
        </div>
      )}

      <SiteVisitModal
        open={visitOpen}
        onClose={() => setVisitOpen(false)}
        apartmentTypes={apartmentTypes}
      />
    </div>
  );
}
