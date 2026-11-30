"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Building2,
  BookmarkCheck,
  Users,
  SlidersHorizontal,
  Download,
  LogOut,
  Plus,
  Upload,
  CheckCircle2,
  Bell,
  ShieldCheck,
} from "lucide-react";
import { GlassBadge, GlassButton, GlassSurface } from "@/components/glass/LiquidGlass";
import { formatApartmentBadge } from "@/lib/three/layouts";
import { formatDateTime, formatInrExact, cn } from "@/lib/utils";
import type {
  AmenityItem,
  ApartmentType,
  ApartmentUnit,
  AuditLogRecord,
  BookingRecord,
  BookingStatus,
  EnquiryRecord,
  GalleryImage,
  NotificationRecord,
  PaymentRecord,
  ProjectConfig,
  RefundRecord,
  RoomConfig,
  SiteVisitRecord,
  UserProfile,
} from "@/types/domain";

type AdminTab = "overview" | "apartments" | "bookings" | "customers" | "cms" | "reports";

export function AdminDashboardClient({
  adminUser,
  initialData,
}: {
  adminUser: UserProfile;
  initialData: {
    project: ProjectConfig;
    apartmentTypes: ApartmentType[];
    units: ApartmentUnit[];
    rooms: RoomConfig[];
    amenities: AmenityItem[];
    gallery: GalleryImage[];
    stats: {
      registeredUsers: number;
      totalBookings: number;
      pendingBookings: number;
      confirmedBookings: number;
      successfulPayments: number;
      failedPayments: number;
      totalEnquiries: number;
      totalSiteVisits: number;
      verifiedRevenueInr: number;
      totalUnits: number;
      availableUnits: number;
      lockedUnits: number;
      bookedUnits: number;
      holdUnits: number;
      totalRoomsConfigured: number;
      totalRoomsInventory: number;
      availableRoomsInventory: number;
    };
    customers: UserProfile[];
    bookings: BookingRecord[];
    payments: PaymentRecord[];
    refunds: RefundRecord[];
    enquiries: EnquiryRecord[];
    siteVisits: SiteVisitRecord[];
    notifications: NotificationRecord[];
    auditLogs: AuditLogRecord[];
  };
}) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [data, setData] = useState(initialData);
  const [toast, setToast] = useState<string | null>(null);
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");
  const [customerSearch, setCustomerSearch] = useState("");

  // CMS Project Form State
  const [projectForm, setProjectForm] = useState<ProjectConfig>(initialData.project);

  // Unit Creator State
  const [newUnitTypeId, setNewUnitTypeId] = useState(
    initialData.apartmentTypes[0]?.id || ""
  );
  const [newUnitCode, setNewUnitCode] = useState("");
  const [newUnitTower, setNewUnitTower] = useState("Tower A");
  const [newUnitFloor, setNewUnitFloor] = useState("12");
  const [newUnitPrice, setNewUnitPrice] = useState("");

  // Amenity Creator State
  const [amenityTitle, setAmenityTitle] = useState("");
  const [amenitySubtitle, setAmenitySubtitle] = useState("");
  const [amenityDesc, setAmenityDesc] = useState("");

  // Category editor drafts & room/unit controls
  const [typeDrafts, setTypeDrafts] = useState<Record<string, Partial<ApartmentType>>>(
    {}
  );
  const [roomDrafts, setRoomDrafts] = useState<Record<string, Partial<RoomConfig>>>({});
  const [unitFilterType, setUnitFilterType] = useState<string>("all");
  const [roomFilterType, setRoomFilterType] = useState<string>(
    initialData.apartmentTypes[0]?.id || ""
  );
  const [exportDataset, setExportDataset] = useState<
    "bookings" | "payments" | "customers" | "units" | "rooms" | "leads" | "audit"
  >("bookings");
  const [exportStatus, setExportStatus] = useState<string>("all");
  const [exportQuery, setExportQuery] = useState<string>("");

  function buildExportHref(format: "csv" | "pdf", overrideType?: string, overrideStatus?: string) {
    const qs = new URLSearchParams({
      type: overrideType || exportDataset,
      format,
      status: overrideStatus || exportStatus,
    });
    if (exportQuery.trim()) qs.set("q", exportQuery.trim());
    return `/api/admin/export?${qs.toString()}`;
  }

  async function handleUpdateUnitStatus(
    u: ApartmentUnit,
    status: "available" | "hold" | "booked" | "sold" | "archived"
  ) {
    const res = await fetch("/api/admin/units", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: u.id,
        apartmentTypeId: u.apartmentTypeId,
        unitCode: u.unitCode,
        towerLabel: u.towerLabel,
        floorNumberLabel: u.floorNumberLabel,
        facing: u.facing,
        listedPriceInr: u.listedPriceInr,
        bookingAmountInr: u.bookingAmountInr,
        isDemoUnit: u.isDemoUnit,
        status,
      }),
    });
    if (res.ok) {
      showToast(`Unit ${u.unitCode} marked "${status}".`);
      await refreshOverview();
    }
  }

  async function handleSaveRoom(rm: RoomConfig) {
    const draft = roomDrafts[rm.id] || {};
    const res = await fetch("/api/admin/rooms", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: rm.id,
        name: draft.name ?? rm.name,
        dimensionsLabel: draft.dimensionsLabel ?? rm.dimensionsLabel,
        areaLabel: draft.areaLabel ?? rm.areaLabel,
        description: draft.description ?? rm.description,
      }),
    });
    if (res.ok) {
      showToast(`Saved room "${draft.name ?? rm.name}" specification.`);
      await refreshOverview();
    }
  }

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  }

  async function refreshOverview() {
    const res = await fetch("/api/admin/overview");
    if (res.ok) {
      const json = await res.json();
      setData(json);
    }
  }

  async function handleSaveProject(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/project", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(projectForm),
    });
    if (res.ok) {
      showToast("Project CMS configuration updated cleanly.");
      await refreshOverview();
      router.refresh();
    }
  }

  async function handleSaveApartmentType(apt: ApartmentType) {
    const draft = typeDrafts[apt.id] || {};
    const res = await fetch("/api/admin/apartments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: apt.id,
        startingPriceInr: draft.startingPriceInr ?? apt.startingPriceInr,
        bookingAmountInr: draft.bookingAmountInr ?? apt.bookingAmountInr,
        carpetAreaLabel: draft.carpetAreaLabel ?? apt.carpetAreaLabel,
        dimensionsLabel: draft.dimensionsLabel ?? apt.dimensionsLabel,
        floorRangeLabel: draft.floorRangeLabel ?? apt.floorRangeLabel,
        isActive: draft.isActive ?? apt.isActive,
      }),
    });
    if (res.ok) {
      showToast(`Saved ${apt.name} configuration.`);
      await refreshOverview();
    }
  }

  async function handleCreateUnit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/units", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        apartmentTypeId: newUnitTypeId,
        unitCode: newUnitCode,
        towerLabel: newUnitTower,
        floorNumberLabel: newUnitFloor,
        listedPriceInr: newUnitPrice ? Number(newUnitPrice) : null,
        status: "available",
        isDemoUnit: false,
      }),
    });
    if (res.ok) {
      setNewUnitCode("");
      setNewUnitPrice("");
      showToast("Added inventory unit to database.");
      await refreshOverview();
    }
  }

  async function handleUploadAsset(
    file: File | undefined,
    kind: "floorplan" | "model3d" | "gallery",
    apartmentTypeId?: string
  ) {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", kind);
    fd.append("title", file.name);
    if (apartmentTypeId) fd.append("apartmentTypeId", apartmentTypeId);

    const res = await fetch("/api/admin/media", { method: "POST", body: fd });
    const json = await res.json();
    if (res.ok) {
      showToast(`Uploaded ${kind} asset: ${json.url}`);
      await refreshOverview();
    } else {
      showToast(json.error || "Upload failed");
    }
  }

  async function handleUpdateBookingStatus(bookingId: string, status: BookingStatus) {
    const res = await fetch(`/api/admin/bookings/${bookingId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (res.ok) {
      showToast(`Booking transitioned to "${status}".`);
      await refreshOverview();
    } else {
      showToast(json.error || "Transition not permitted.");
    }
  }

  async function handleLeadStatus(
    table: "enquiries" | "site_visit_requests",
    id: string,
    status: string
  ) {
    const res = await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ table, id, status }),
    });
    if (res.ok) {
      showToast("Lead status updated.");
      await refreshOverview();
    }
  }

  async function handleAddAmenity(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/amenities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: "custom",
        title: amenityTitle,
        subtitle: amenitySubtitle,
        description: amenityDesc,
        isBuilderSupplied: true,
      }),
    });
    if (res.ok) {
      setAmenityTitle("");
      setAmenitySubtitle("");
      setAmenityDesc("");
      showToast("Added builder amenity.");
      await refreshOverview();
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const filteredBookings = useMemo(() => {
    return data.bookings.filter((b) => {
      const q = bookingSearch.toLowerCase();
      const matchQuery =
        !q ||
        b.bookingReference.toLowerCase().includes(q) ||
        b.applicantName.toLowerCase().includes(q) ||
        b.applicantEmail.toLowerCase().includes(q);
      const matchStatus =
        bookingStatusFilter === "all" || b.status === bookingStatusFilter;
      return matchQuery && matchStatus;
    });
  }, [data.bookings, bookingSearch, bookingStatusFilter]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.toLowerCase();
    return data.customers.filter(
      (c) =>
        !q ||
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone || "").toLowerCase().includes(q)
    );
  }, [data.customers, customerSearch]);

  const navTabs: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "apartments", label: "Residences & 3D", icon: Building2 },
    { id: "bookings", label: "Bookings & Payments", icon: BookmarkCheck },
    { id: "customers", label: "Customers & Leads", icon: Users },
    { id: "cms", label: "Project CMS", icon: SlidersHorizontal },
    { id: "reports", label: "Reports & Audit", icon: Download },
  ];

  return (
    <div className="space-y-6">
      {toast && (
        <div className="liquid-glass-elevated flex items-center gap-2 rounded-2xl border-[#d9b97c]/45 px-4 py-3 text-sm text-[#ecd4a4]">
          <CheckCircle2 className="h-4 w-4 text-emerald-300" />
          <span>{toast}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Admin Sidebar */}
        <GlassSurface intensity="elevated" className="h-fit p-5 lg:col-span-3">
          <div className="border-b border-white/10 pb-4">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.2em] text-[#d9b97c] uppercase">
              <ShieldCheck className="h-3.5 w-3.5" /> Admin Console
            </div>
            <div className="font-display mt-1 text-2xl font-semibold text-[#f4efe6]">
              {adminUser.fullName}
            </div>
            <div className="text-xs text-[#f4efe6]/55 truncate">{adminUser.email}</div>
            <div className="mt-2">
              <GlassBadge tone={data.project.isLivePaymentEnabled ? "emerald" : "amber"}>
                {data.project.isLivePaymentEnabled ? "Live Razorpay" : "Demo Mode Active"}
              </GlassBadge>
            </div>
          </div>

          <nav className="mt-4 space-y-1.5">
            {navTabs.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition cursor-pointer",
                    active
                      ? "liquid-glass-gold-cta font-semibold text-[#090b10]"
                      : "text-[#f4efe6]/75 hover:bg-white/[0.06] hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full border border-white/12 py-2.5 text-xs text-[#f4efe6]/70 hover:border-rose-400/45 hover:text-rose-200 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </GlassSurface>

        {/* Admin Main Area */}
        <div className="space-y-6 lg:col-span-9">
          {/* OVERVIEW */}
          {tab === "overview" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {[
                  { label: "Total Units", val: data.stats.totalUnits },
                  { label: "Available Units", val: data.stats.availableUnits },
                  { label: "Booked / Sold Units", val: data.stats.bookedUnits },
                  { label: "Locked / Hold Units", val: data.stats.lockedUnits + data.stats.holdUnits },
                  { label: "Total Rooms Inventory", val: data.stats.totalRoomsInventory },
                  { label: "Available Rooms Now", val: data.stats.availableRoomsInventory },
                  { label: "Configured Room Plans", val: data.stats.totalRoomsConfigured },
                  { label: "Registered Users", val: data.stats.registeredUsers },
                  { label: "Total Bookings", val: data.stats.totalBookings },
                  { label: "Pending Bookings", val: data.stats.pendingBookings },
                  { label: "Confirmed Bookings", val: data.stats.confirmedBookings },
                  { label: "Verified Payments", val: data.stats.successfulPayments },
                  { label: "Failed Payments", val: data.stats.failedPayments },
                  { label: "Customer Enquiries", val: data.stats.totalEnquiries },
                  { label: "Site Visits", val: data.stats.totalSiteVisits },
                  {
                    label: "Verified Token Volume",
                    val: formatInrExact(data.stats.verifiedRevenueInr),
                  },
                ].map((kpi) => (
                  <GlassSurface key={kpi.label} intensity="medium" className="p-4">
                    <div className="text-[10px] tracking-[0.16em] text-[#d9b97c] uppercase">
                      {kpi.label}
                    </div>
                    <div className="font-mono-num mt-1.5 text-2xl font-semibold text-[#f4efe6]">
                      {kpi.val}
                    </div>
                  </GlassSurface>
                ))}
              </div>

              {/* Tower Floor & Availability Control Breakdown */}
              <GlassSurface intensity="medium" className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-2xl font-semibold">
                    Building Inventory &amp; Room Allocation Control
                  </h3>
                  <GlassButton
                    size="sm"
                    variant="glass"
                    onClick={() => setTab("apartments")}
                  >
                    Manage Floors &amp; Rooms →
                  </GlassButton>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {data.apartmentTypes.map((apt) => {
                    const typeUnits = data.units.filter((u) => u.apartmentTypeId === apt.id);
                    const availUnits = typeUnits.filter((u) => u.status === "available").length;
                    const roomPerUnit = data.rooms.filter((r) => r.apartmentTypeId === apt.id).length;
                    return (
                      <div
                        key={apt.id}
                        className="rounded-2xl border border-white/10 bg-black/35 p-4 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-display text-lg font-semibold text-[#ecd4a4]">
                            {formatApartmentBadge(apt.code)}
                          </div>
                          <span className="font-mono-num text-[11px] text-[#f4efe6]/70">
                            {formatInrExact(apt.startingPriceInr)}
                          </span>
                        </div>
                        <div className="mt-1 text-[#f4efe6]/75">
                          Units: <strong className="font-mono-num text-emerald-300">{availUnits}</strong> / {typeUnits.length} Available
                        </div>
                        <div className="mt-0.5 text-[#f4efe6]/60">
                          Rooms/Unit: <strong className="font-mono-num">{roomPerUnit}</strong> ({availUnits * roomPerUnit} avail. rooms)
                        </div>
                      </div>
                    );
                  })}
                </div>
              </GlassSurface>

              <GlassSurface intensity="medium" className="p-6">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-[#d9b97c]" />
                  <h3 className="font-display text-2xl font-semibold">
                    System Notifications &amp; Email Dispatch Log
                  </h3>
                </div>
                <div className="mt-4 max-h-80 space-y-2 overflow-y-auto pr-1">
                  {data.notifications.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs"
                    >
                      <div className="flex flex-wrap justify-between gap-2 font-semibold text-[#ecd4a4]">
                        <span>
                          [{n.audience.toUpperCase()}] {n.title}
                        </span>
                        <span className="font-mono-num text-[10px] text-[#f4efe6]/55">
                          {n.emailTo} &bull; {n.emailStatus} &bull; {formatDateTime(n.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-[#f4efe6]/72">{n.body}</p>
                    </div>
                  ))}
                </div>
              </GlassSurface>
            </div>
          )}

          {/* APARTMENTS, FLOOR PLANS, 3D MODELS & INVENTORY UNITS */}
          {tab === "apartments" && (
            <div className="space-y-6">
              <GlassSurface intensity="elevated" className="space-y-5 p-6">
                <h2 className="font-display text-3xl font-semibold">
                  Residence Configurations &amp; 3D Assets
                </h2>
                <div className="space-y-4">
                  {data.apartmentTypes.map((apt) => {
                    const draft = typeDrafts[apt.id] || {};
                    return (
                      <div
                        key={apt.id}
                        className="rounded-2xl border border-white/12 bg-black/35 p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-display text-2xl font-semibold text-[#ecd4a4]">
                              {apt.name} ({apt.code})
                            </span>
                            <span className="ml-3 text-xs text-[#f4efe6]/55">
                              Model: {apt.model?.format.toUpperCase()}
                            </span>
                          </div>
                          <GlassButton
                            variant="gold"
                            size="sm"
                            onClick={() => handleSaveApartmentType(apt)}
                          >
                            Save Changes
                          </GlassButton>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-4">
                          <div>
                            <label className="mb-1 block text-[10px] uppercase text-[#f4efe6]/55">
                              Starting Price (INR)
                            </label>
                            <input
                              type="number"
                              value={draft.startingPriceInr ?? apt.startingPriceInr}
                              onChange={(e) =>
                                setTypeDrafts((p) => ({
                                  ...p,
                                  [apt.id]: {
                                    ...p[apt.id],
                                    startingPriceInr: Number(e.target.value),
                                  },
                                }))
                              }
                              className="liquid-glass-input w-full rounded-xl px-3 py-2 text-xs font-mono-num"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[10px] uppercase text-[#f4efe6]/55">
                              Booking Token (INR)
                            </label>
                            <input
                              type="number"
                              value={draft.bookingAmountInr ?? apt.bookingAmountInr ?? ""}
                              onChange={(e) =>
                                setTypeDrafts((p) => ({
                                  ...p,
                                  [apt.id]: {
                                    ...p[apt.id],
                                    bookingAmountInr: e.target.value
                                      ? Number(e.target.value)
                                      : null,
                                  },
                                }))
                              }
                              className="liquid-glass-input w-full rounded-xl px-3 py-2 text-xs font-mono-num"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[10px] uppercase text-[#f4efe6]/55">
                              Carpet Area Label
                            </label>
                            <input
                              value={draft.carpetAreaLabel ?? apt.carpetAreaLabel ?? ""}
                              onChange={(e) =>
                                setTypeDrafts((p) => ({
                                  ...p,
                                  [apt.id]: {
                                    ...p[apt.id],
                                    carpetAreaLabel: e.target.value,
                                  },
                                }))
                              }
                              placeholder="Configurable"
                              className="liquid-glass-input w-full rounded-xl px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[10px] uppercase text-[#f4efe6]/55">
                              Floor Range Label
                            </label>
                            <input
                              value={draft.floorRangeLabel ?? apt.floorRangeLabel ?? ""}
                              onChange={(e) =>
                                setTypeDrafts((p) => ({
                                  ...p,
                                  [apt.id]: {
                                    ...p[apt.id],
                                    floorRangeLabel: e.target.value,
                                  },
                                }))
                              }
                              placeholder="Configurable"
                              className="liquid-glass-input w-full rounded-xl px-3 py-2 text-xs"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-3 pt-1 text-xs">
                          <label className="liquid-glass-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[#ecd4a4]">
                            <Upload className="h-3.5 w-3.5" />
                            Upload Floor Plan
                            <input
                              type="file"
                              accept=".jpg,.jpeg,.png,.webp,.svg"
                              className="hidden"
                              onChange={(e) =>
                                handleUploadAsset(
                                  e.target.files?.[0],
                                  "floorplan",
                                  apt.id
                                )
                              }
                            />
                          </label>
                          <label className="liquid-glass-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[#ecd4a4]">
                            <Upload className="h-3.5 w-3.5" />
                            Upload 3D GLB/GLTF Model
                            <input
                              type="file"
                              accept=".glb,.gltf"
                              className="hidden"
                              onChange={(e) =>
                                handleUploadAsset(
                                  e.target.files?.[0],
                                  "model3d",
                                  apt.id
                                )
                              }
                            />
                          </label>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </GlassSurface>

              {/* Inventory Units Builder */}
              <GlassSurface intensity="medium" className="space-y-4 p-6">
                <h3 className="font-display text-2xl font-semibold">
                  Add Builder Inventory Unit
                </h3>
                <form onSubmit={handleCreateUnit} className="grid gap-3 sm:grid-cols-5">
                  <select
                    value={newUnitTypeId}
                    onChange={(e) => setNewUnitTypeId(e.target.value)}
                    className="liquid-glass-input rounded-xl bg-[#0e131e] px-3 py-2 text-xs"
                  >
                    {data.apartmentTypes.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.code}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    value={newUnitCode}
                    onChange={(e) => setNewUnitCode(e.target.value)}
                    placeholder="Unit e.g. A-1204"
                    className="liquid-glass-input rounded-xl px-3 py-2 text-xs"
                  />
                  <input
                    value={newUnitTower}
                    onChange={(e) => setNewUnitTower(e.target.value)}
                    placeholder="Tower"
                    className="liquid-glass-input rounded-xl px-3 py-2 text-xs"
                  />
                  <input
                    value={newUnitFloor}
                    onChange={(e) => setNewUnitFloor(e.target.value)}
                    placeholder="Floor e.g. 12"
                    className="liquid-glass-input rounded-xl px-3 py-2 text-xs"
                  />
                  <div className="flex gap-2">
                    <input
                      value={newUnitPrice}
                      onChange={(e) => setNewUnitPrice(e.target.value)}
                      placeholder="Price INR"
                      type="number"
                      className="liquid-glass-input w-full rounded-xl px-3 py-2 text-xs"
                    />
                    <GlassButton type="submit" variant="gold" size="sm" className="shrink-0">
                      <Plus className="h-3.5 w-3.5" /> Add
                    </GlassButton>
                  </div>
                </form>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                  <div className="text-xs text-[#ecd4a4] font-semibold uppercase tracking-widest">
                    24-Floor Units Control ({data.units.length} total units)
                  </div>
                  <select
                    value={unitFilterType}
                    onChange={(e) => setUnitFilterType(e.target.value)}
                    className="liquid-glass-input rounded-full bg-[#0e131e] px-3.5 py-1.5 text-xs"
                  >
                    <option value="all">All BHK Tiers</option>
                    {data.apartmentTypes.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.code} Only
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid max-h-96 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                  {data.units
                    .filter((u) => unitFilterType === "all" || u.apartmentTypeId === unitFilterType)
                    .map((u) => (
                      <div
                        key={u.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-mono-num font-semibold text-[#f4efe6]">
                            {u.unitCode}
                          </div>
                          <div className="truncate text-[10px] text-[#f4efe6]/55">
                            {u.floorNumberLabel} &bull; {u.facing || u.towerLabel}
                          </div>
                        </div>
                        <select
                          value={u.status}
                          onChange={(e) =>
                            handleUpdateUnitStatus(
                              u,
                              e.target.value as
                                | "available"
                                | "hold"
                                | "booked"
                                | "sold"
                                | "archived"
                            )
                          }
                          className="liquid-glass-input rounded-full bg-[#0e131e] px-2.5 py-1 text-[11px]"
                        >
                          <option value="available">available</option>
                          <option value="hold">hold</option>
                          <option value="booked">booked</option>
                          <option value="sold">sold</option>
                          <option value="archived">archived</option>
                        </select>
                      </div>
                    ))}
                </div>
              </GlassSurface>

              {/* Room-by-Room Control Editor */}
              <GlassSurface intensity="medium" className="space-y-4 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-2xl font-semibold">
                    Room Specifications &amp; Dimensions Control
                  </h3>
                  <select
                    value={roomFilterType}
                    onChange={(e) => setRoomFilterType(e.target.value)}
                    className="liquid-glass-input rounded-full bg-[#0e131e] px-4 py-2 text-xs"
                  >
                    {data.apartmentTypes.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-3">
                  {data.rooms
                    .filter((r) => r.apartmentTypeId === roomFilterType)
                    .map((rm) => {
                      const rd = roomDrafts[rm.id] || {};
                      return (
                        <div
                          key={rm.id}
                          className="rounded-2xl border border-white/12 bg-black/35 p-4 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-sm text-[#ecd4a4]">
                              {rm.name} ({rm.category})
                            </span>
                            <GlassButton
                              size="sm"
                              variant="gold"
                              onClick={() => handleSaveRoom(rm)}
                            >
                              Save Room
                            </GlassButton>
                          </div>
                          <div className="grid gap-3 sm:grid-cols-3">
                            <input
                              value={rd.name ?? rm.name}
                              onChange={(e) =>
                                setRoomDrafts((p) => ({
                                  ...p,
                                  [rm.id]: { ...p[rm.id], name: e.target.value },
                                }))
                              }
                              placeholder="Room Name"
                              className="liquid-glass-input rounded-xl px-3 py-2 text-xs"
                            />
                            <input
                              value={rd.dimensionsLabel ?? rm.dimensionsLabel ?? ""}
                              onChange={(e) =>
                                setRoomDrafts((p) => ({
                                  ...p,
                                  [rm.id]: { ...p[rm.id], dimensionsLabel: e.target.value || null },
                                }))
                              }
                              placeholder="Dimensions e.g. 18ft x 14ft"
                              className="liquid-glass-input rounded-xl px-3 py-2 text-xs"
                            />
                            <input
                              value={rd.areaLabel ?? rm.areaLabel ?? ""}
                              onChange={(e) =>
                                setRoomDrafts((p) => ({
                                  ...p,
                                  [rm.id]: { ...p[rm.id], areaLabel: e.target.value || null },
                                }))
                              }
                              placeholder="Area e.g. 252 sq.ft."
                              className="liquid-glass-input rounded-xl px-3 py-2 text-xs"
                            />
                          </div>
                          <input
                            value={rd.description ?? rm.description}
                            onChange={(e) =>
                              setRoomDrafts((p) => ({
                                ...p,
                                [rm.id]: { ...p[rm.id], description: e.target.value },
                              }))
                            }
                            placeholder="Room description"
                            className="liquid-glass-input w-full rounded-xl px-3 py-2 text-xs"
                          />
                        </div>
                      );
                    })}
                </div>
              </GlassSurface>
            </div>
          )}

          {/* BOOKINGS & PAYMENTS */}
          {tab === "bookings" && (
            <div className="space-y-6">
              <GlassSurface intensity="elevated" className="space-y-4 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-3xl font-semibold">
                    Bookings Management
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    <input
                      value={bookingSearch}
                      onChange={(e) => setBookingSearch(e.target.value)}
                      placeholder="Search ref, buyer, email..."
                      className="liquid-glass-input rounded-full px-4 py-2 text-xs"
                    />
                    <select
                      value={bookingStatusFilter}
                      onChange={(e) => setBookingStatusFilter(e.target.value)}
                      className="liquid-glass-input rounded-full bg-[#0e131e] px-4 py-2 text-xs"
                    >
                      <option value="all">All Statuses</option>
                      <option value="pending_payment">Pending Payment</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="failed">Failed</option>
                      <option value="refund_requested">Refund Requested</option>
                      <option value="refunded">Refunded</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {filteredBookings.map((b) => (
                    <div
                      key={b.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/35 p-4 text-xs"
                    >
                      <div>
                        <div className="font-mono-num text-sm font-bold text-[#ecd4a4]">
                          {b.bookingReference} &bull; {b.apartmentTypeName || b.apartmentCode}
                        </div>
                        <div className="mt-0.5 text-[#f4efe6]/75">
                          {b.applicantName} ({b.applicantEmail}) &bull;{" "}
                          {formatInrExact(b.bookingAmountInr)}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <GlassBadge
                          tone={
                            b.status === "confirmed"
                              ? "emerald"
                              : b.status === "refund_requested" || b.status === "pending_payment"
                              ? "amber"
                              : "rose"
                          }
                        >
                          {b.status}
                        </GlassBadge>
                        <a href={`/api/bookings/${b.id}/receipt-pdf`} download>
                          <GlassButton size="sm" variant="glass">
                            <Download className="h-3 w-3 text-[#d9b97c]" /> PDF Bill
                          </GlassButton>
                        </a>
                        {b.status === "refund_requested" && (
                          <GlassButton
                            size="sm"
                            variant="gold"
                            onClick={() => handleUpdateBookingStatus(b.id, "refunded")}
                          >
                            Approve Refund
                          </GlassButton>
                        )}
                        {b.status === "pending_payment" && (
                          <GlassButton
                            size="sm"
                            variant="danger"
                            onClick={() => handleUpdateBookingStatus(b.id, "cancelled")}
                          >
                            Cancel Hold
                          </GlassButton>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </GlassSurface>

              <GlassSurface intensity="medium" className="space-y-3 p-6">
                <h3 className="font-display text-2xl font-semibold">
                  Payment Gateway Ledger
                </h3>
                <div className="space-y-2">
                  {data.payments.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs"
                    >
                      <div className="font-mono-num">
                        <span className="text-[#ecd4a4] font-semibold">
                          {p.receiptNumber || p.razorpayOrderId}
                        </span>
                        <span className="ml-2 text-[#f4efe6]/60">
                          ({p.provider} &bull; {p.method || "-"})
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono-num font-semibold">
                          {formatInrExact(p.amountInr)}
                        </span>
                        <GlassBadge
                          tone={
                            p.status === "verified"
                              ? "emerald"
                              : p.status === "failed"
                              ? "rose"
                              : "amber"
                          }
                        >
                          {p.status}
                        </GlassBadge>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassSurface>
            </div>
          )}

          {/* CUSTOMERS & LEADS */}
          {tab === "customers" && (
            <div className="space-y-6">
              <GlassSurface intensity="elevated" className="space-y-4 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-3xl font-semibold">
                    Customer Directory
                  </h2>
                  <input
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Search customer name / email / phone..."
                    className="liquid-glass-input rounded-full px-4 py-2 text-xs"
                  />
                </div>
                <div className="space-y-2">
                  {filteredCustomers.map((c) => (
                    <div
                      key={c.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-[#f4efe6]">{c.fullName}</div>
                        <div className="text-[#f4efe6]/60">
                          {c.email} {c.phone ? `• ${c.phone}` : ""}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {c.roles.map((r) => (
                          <GlassBadge key={r} tone={r === "admin" ? "champagne" : "neutral"}>
                            {r}
                          </GlassBadge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </GlassSurface>

              <GlassSurface intensity="medium" className="space-y-4 p-6">
                <h3 className="font-display text-2xl font-semibold">
                  Enquiries &amp; Site Visits
                </h3>
                <div className="space-y-2.5">
                  {data.enquiries.map((eq) => (
                    <div
                      key={eq.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/35 p-3.5 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-[#ecd4a4]">
                          {eq.fullName} ({eq.preferredChannel}) &bull; {eq.phone}
                        </div>
                        <div className="text-[#f4efe6]/65">{eq.message || eq.email}</div>
                      </div>
                      <select
                        value={eq.status}
                        onChange={(e) =>
                          handleLeadStatus("enquiries", eq.id, e.target.value)
                        }
                        className="liquid-glass-input rounded-full bg-[#0e131e] px-3 py-1.5 text-xs"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="qualified">Qualified</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>
                  ))}

                  {data.siteVisits.map((v) => (
                    <div
                      key={v.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#d9b97c]/25 bg-[#d9b97c]/8 p-3.5 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-[#ecd4a4]">
                          Visit: {v.fullName} &bull; {v.preferredDate} ({v.preferredSlot})
                        </div>
                        <div className="text-[#f4efe6]/70">
                          {v.phone} &bull; {v.visitorsCount} visitors
                        </div>
                      </div>
                      <select
                        value={v.status}
                        onChange={(e) =>
                          handleLeadStatus("site_visit_requests", v.id, e.target.value)
                        }
                        className="liquid-glass-input rounded-full bg-[#0e131e] px-3 py-1.5 text-xs"
                      >
                        <option value="requested">Requested</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  ))}
                </div>
              </GlassSurface>
            </div>
          )}

          {/* PROJECT CMS */}
          {tab === "cms" && (
            <div className="space-y-6">
              <GlassSurface intensity="elevated" className="p-6 md:p-8">
                <h2 className="font-display text-3xl font-semibold">
                  Configurable Builder &amp; Project CMS
                </h2>
                <form onSubmit={handleSaveProject} className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[10px] uppercase text-[#f4efe6]/60">
                      Builder Name
                    </label>
                    <input
                      value={projectForm.builderName}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, builderName: e.target.value })
                      }
                      className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] uppercase text-[#f4efe6]/60">
                      Project Name
                    </label>
                    <input
                      value={projectForm.projectName}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, projectName: e.target.value })
                      }
                      className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] uppercase text-[#f4efe6]/60">
                      Location Label
                    </label>
                    <input
                      value={projectForm.locationLabel}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, locationLabel: e.target.value })
                      }
                      className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] uppercase text-[#f4efe6]/60">
                      Full Project &amp; Sales Gallery Address
                    </label>
                    <input
                      value={projectForm.address || ""}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, address: e.target.value })
                      }
                      placeholder="Plot, Promenade, City & PIN"
                      className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] uppercase text-[#f4efe6]/60">
                      RERA Registration Number
                    </label>
                    <input
                      value={projectForm.reraNumber || ""}
                      onChange={(e) =>
                        setProjectForm({
                          ...projectForm,
                          reraNumber: e.target.value || null,
                        })
                      }
                      placeholder="To be configured before launch"
                      className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] uppercase text-[#f4efe6]/60">
                      Possession Timeline
                    </label>
                    <input
                      value={projectForm.possessionDate || ""}
                      onChange={(e) =>
                        setProjectForm({
                          ...projectForm,
                          possessionDate: e.target.value || null,
                        })
                      }
                      placeholder="e.g. Q4 2029 (Configurable)"
                      className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] uppercase text-[#f4efe6]/60">
                      Advisory Email
                    </label>
                    <input
                      value={projectForm.contactEmail}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, contactEmail: e.target.value })
                      }
                      className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] uppercase text-[#f4efe6]/60">
                      Optional Official Office Line (blank = hidden)
                    </label>
                    <input
                      value={projectForm.contactPhone}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, contactPhone: e.target.value })
                      }
                      placeholder="Leave blank to keep private"
                      className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-[10px] uppercase text-[#f4efe6]/60">
                      Booking Terms
                    </label>
                    <textarea
                      rows={3}
                      value={projectForm.bookingTerms}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, bookingTerms: e.target.value })
                      }
                      className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4">
                    <label className="flex items-center gap-2.5 text-xs text-amber-100 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={projectForm.isLivePaymentEnabled}
                        onChange={(e) =>
                          setProjectForm({
                            ...projectForm,
                            isLivePaymentEnabled: e.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-[#d9b97c]"
                      />
                      <span>
                        Enable Live Razorpay Gateway (keep OFF until builder credentials &amp; RERA terms are authorized)
                      </span>
                    </label>
                    <GlassButton type="submit" variant="gold">
                      Publish CMS Configuration
                    </GlassButton>
                  </div>
                </form>
              </GlassSurface>

              <GlassSurface intensity="medium" className="p-6">
                <h3 className="font-display text-2xl font-semibold">
                  Add Builder-Supplied Amenity
                </h3>
                <form onSubmit={handleAddAmenity} className="mt-4 grid gap-3 sm:grid-cols-3">
                  <input
                    required
                    value={amenityTitle}
                    onChange={(e) => setAmenityTitle(e.target.value)}
                    placeholder="Amenity title e.g. Private Screening Room"
                    className="liquid-glass-input rounded-xl px-3.5 py-2 text-xs"
                  />
                  <input
                    value={amenitySubtitle}
                    onChange={(e) => setAmenitySubtitle(e.target.value)}
                    placeholder="Subtitle"
                    className="liquid-glass-input rounded-xl px-3.5 py-2 text-xs"
                  />
                  <GlassButton type="submit" variant="gold" size="sm">
                    <Plus className="h-3.5 w-3.5" /> Add Amenity
                  </GlassButton>
                </form>
              </GlassSurface>
            </div>
          )}

          {/* REPORTS & AUDIT */}
          {tab === "reports" && (
            <div className="space-y-6">
              <GlassSurface intensity="elevated" className="space-y-5 p-6">
                <div>
                  <div className="text-[11px] font-semibold tracking-[0.2em] text-[#d9b97c] uppercase">
                    Flexible Data Export Engine
                  </div>
                  <h2 className="font-display mt-1 text-3xl font-semibold">
                    Custom CSV &amp; Multi-Page PDF Reports
                  </h2>
                  <p className="mt-1 text-xs text-[#f4efe6]/68">
                    Select any operational dataset, apply status or keyword filters, and download either UTF-8 Excel CSV or formatted A4 landscape PDF reports.
                  </p>
                </div>

                {/* Flexible Export Filter Controls */}
                <div className="grid gap-3 rounded-2xl border border-white/10 bg-black/35 p-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[10px] tracking-wider text-[#f4efe6]/60 uppercase">
                      Dataset
                    </label>
                    <select
                      value={exportDataset}
                      onChange={(e) => {
                        setExportDataset(e.target.value as typeof exportDataset);
                        setExportStatus("all");
                      }}
                      className="liquid-glass-input w-full rounded-xl bg-[#0e131e] px-3 py-2 text-xs"
                    >
                      <option value="bookings">Bookings &amp; Transactions</option>
                      <option value="payments">Payments &amp; Verified Receipts</option>
                      <option value="units">24-Floor &amp; Villa Units Inventory</option>
                      <option value="rooms">Configured Room Specifications</option>
                      <option value="customers">Registered Customers</option>
                      <option value="leads">Enquiries &amp; Site Visits</option>
                      <option value="audit">Administrator Audit Logs</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[10px] tracking-wider text-[#f4efe6]/60 uppercase">
                      Status / Tier Filter
                    </label>
                    <select
                      value={exportStatus}
                      onChange={(e) => setExportStatus(e.target.value)}
                      className="liquid-glass-input w-full rounded-xl bg-[#0e131e] px-3 py-2 text-xs"
                    >
                      <option value="all">All Records</option>
                      <option value="available">Available Units</option>
                      <option value="hold">Hold Units</option>
                      <option value="booked">Booked Units</option>
                      <option value="confirmed">Confirmed Bookings</option>
                      <option value="pending_payment">Pending Payment</option>
                      <option value="verified">Verified Payments / Users</option>
                      <option value="failed">Failed</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[10px] tracking-wider text-[#f4efe6]/60 uppercase">
                      Keyword Filter
                    </label>
                    <input
                      value={exportQuery}
                      onChange={(e) => setExportQuery(e.target.value)}
                      placeholder="Ref, unit code, email, or name..."
                      className="liquid-glass-input w-full rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <a href={buildExportHref("csv")} download>
                    <GlassButton variant="gold">
                      <Download className="h-4 w-4" />
                      <span>Download Filtered CSV</span>
                    </GlassButton>
                  </a>
                  <a href={buildExportHref("pdf")} download>
                    <GlassButton variant="glass">
                      <Download className="h-4 w-4 text-[#d9b97c]" />
                      <span>Download Multi-Page PDF Report</span>
                    </GlassButton>
                  </a>
                </div>

                {/* One-Click Quick Presets */}
                <div className="grid gap-3 border-t border-white/10 pt-4 sm:grid-cols-3">
                  {[
                    { type: "bookings", label: "All Bookings" },
                    { type: "units", label: "Full Unit Inventory" },
                    { type: "payments", label: "Payment Receipts" },
                  ].map((preset) => (
                    <div
                      key={preset.type}
                      className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs"
                    >
                      <span className="font-medium text-[#f4efe6]">{preset.label}</span>
                      <div className="flex items-center gap-1.5">
                        <a
                          href={`/api/admin/export?type=${preset.type}&format=csv`}
                          download
                          className="rounded-lg border border-white/15 px-2.5 py-1 text-[10px] font-semibold text-[#ecd4a4] hover:border-[#d9b97c]"
                        >
                          CSV
                        </a>
                        <a
                          href={`/api/admin/export?type=${preset.type}&format=pdf`}
                          download
                          className="rounded-lg border border-[#d9b97c]/40 bg-[#d9b97c]/15 px-2.5 py-1 text-[10px] font-semibold text-[#ecd4a4] hover:bg-[#d9b97c]/25"
                        >
                          PDF
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassSurface>

              <GlassSurface intensity="medium" className="space-y-3 p-6">
                <h3 className="font-display text-2xl font-semibold">
                  Administrator Audit Logs
                </h3>
                <div className="max-h-72 space-y-2 overflow-y-auto">
                  {data.auditLogs.length === 0 ? (
                    <p className="text-xs text-[#f4efe6]/55">
                      No admin mutations recorded yet.
                    </p>
                  ) : (
                    data.auditLogs.map((log) => (
                      <div
                        key={log.id}
                        className="flex flex-wrap justify-between gap-2 rounded-xl border border-white/10 bg-black/30 px-4 py-2.5 text-xs"
                      >
                        <span className="font-mono-num text-[#ecd4a4]">
                          {log.action} &bull; {log.entityTable}
                        </span>
                        <span className="font-mono-num text-[#f4efe6]/55">
                          {log.actorEmail} &bull; {formatDateTime(log.createdAt)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </GlassSurface>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
