"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  UserCircle,
  BookmarkCheck,
  ReceiptText,
  Heart,
  MessageSquare,
  Bell,
  LogOut,
  CheckCircle2,
  Printer,
  ArrowUpRight,
  Download,
} from "lucide-react";
import { GlassBadge, GlassButton, GlassSurface } from "@/components/glass/LiquidGlass";
import { GlassEnquiryCard } from "@/components/forms/GlassEnquiryCard";
import { formatDateTime, formatInrExact, cn } from "@/lib/utils";
import type {
  ApartmentType,
  BookingRecord,
  EnquiryRecord,
  NotificationRecord,
  PaymentRecord,
  RefundRecord,
  SavedApartmentRecord,
  SiteVisitRecord,
  UserProfile,
} from "@/types/domain";

type TabId =
  | "overview"
  | "bookings"
  | "payments"
  | "saved"
  | "enquiries"
  | "profile";

export function CustomerDashboardClient({
  initialUser,
  apartmentTypes,
  initialBookings,
  initialPayments,
  initialRefunds,
  initialSaved,
  initialEnquiries,
  initialSiteVisits,
  initialNotifications,
}: {
  initialUser: UserProfile;
  apartmentTypes: ApartmentType[];
  initialBookings: BookingRecord[];
  initialPayments: PaymentRecord[];
  initialRefunds: RefundRecord[];
  initialSaved: SavedApartmentRecord[];
  initialEnquiries: EnquiryRecord[];
  initialSiteVisits: SiteVisitRecord[];
  initialNotifications: NotificationRecord[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("overview");
  const [user, setUser] = useState<UserProfile>(initialUser);
  const [bookings, setBookings] = useState(initialBookings);
  const [payments] = useState(initialPayments);
  const [refunds, setRefunds] = useState(initialRefunds);
  const [saved, setSaved] = useState(initialSaved);
  const [notifications, setNotifications] = useState(initialNotifications);

  // Profile Editor State
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone || "");
  const [city, setCity] = useState(user.city || "");
  const [address, setAddress] = useState(user.address || "");
  const [panMasked, setPanMasked] = useState(user.panMasked || "");
  const [toast, setToast] = useState<string | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(
    bookings[0] || null
  );

  function notifyToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, phone, city, address, panMasked }),
    });
    const json = await res.json();
    if (res.ok && json.user) {
      setUser(json.user);
      notifyToast("Profile updated cleanly.");
    }
  }

  async function handleCancelBooking(bookingId: string) {
    const res = await fetch(`/api/bookings/${bookingId}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: "Customer requested cancellation via Dashboard" }),
    });
    const json = await res.json();
    if (res.ok && json.booking) {
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? json.booking : b))
      );
      if (json.refund) {
        setRefunds((prev) => [json.refund, ...prev]);
      }
      if (selectedBooking?.id === bookingId) {
        setSelectedBooking(json.booking);
      }
      notifyToast(
        json.refund
          ? "Cancellation & refund request submitted."
          : "Pre-booking cancelled and inventory unlocked."
      );
    }
  }

  async function handleRemoveSaved(apartmentTypeId: string) {
    const res = await fetch("/api/customer/saved", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apartmentTypeId }),
    });
    if (res.ok) {
      setSaved((prev) => prev.filter((s) => s.apartmentTypeId !== apartmentTypeId));
      notifyToast("Removed from saved residences.");
    }
  }

  async function handleMarkNotificationsRead() {
    await fetch("/api/customer/notifications/read", { method: "POST" });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }

  const confirmedCount = bookings.filter((b) => b.status === "confirmed").length;
  const totalPaidInr = payments
    .filter((p) => p.status === "verified")
    .reduce((sum, p) => sum + p.amountInr, 0);

  const navItems: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "bookings", label: "My Bookings", icon: BookmarkCheck },
    { id: "payments", label: "Payments & Receipts", icon: ReceiptText },
    { id: "saved", label: "Saved Residences", icon: Heart },
    { id: "enquiries", label: "Enquiries & Support", icon: MessageSquare },
    { id: "profile", label: "Profile", icon: UserCircle },
  ];

  return (
    <div className="space-y-6">
      {toast && (
        <div className="liquid-glass-elevated flex items-center gap-2 rounded-2xl border-emerald-400/35 px-4 py-3 text-sm text-emerald-200">
          <CheckCircle2 className="h-4 w-4" />
          <span>{toast}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Liquid Glass Left Sidebar */}
        <GlassSurface intensity="medium" className="h-fit p-5 lg:col-span-3">
          <div className="border-b border-white/10 pb-4">
            <div className="text-[10px] font-semibold tracking-[0.18em] text-[#d9b97c] uppercase">
              Customer Portal
            </div>
            <div className="font-display mt-1 text-2xl font-semibold text-[#f4efe6]">
              {user.fullName}
            </div>
            <div className="text-xs text-[#f4efe6]/60 truncate">{user.email}</div>
            <div className="mt-2">
              <GlassBadge tone={user.emailVerified ? "emerald" : "amber"}>
                {user.emailVerified ? "Verified Buyer" : "Email Verification Pending"}
              </GlassBadge>
            </div>
          </div>

          <nav className="mt-4 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition cursor-pointer",
                    active
                      ? "liquid-glass-gold-cta font-semibold text-[#090b10]"
                      : "text-[#f4efe6]/75 hover:bg-white/[0.06] hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-6 border-t border-white/10 pt-4 space-y-2">
            <Link href="/pre-book" className="block">
              <GlassButton variant="glass" size="sm" className="w-full">
                New Pre-Booking <ArrowUpRight className="h-3.5 w-3.5" />
              </GlassButton>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-white/10 py-2 text-xs text-[#f4efe6]/65 hover:border-rose-400/40 hover:text-rose-200 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </GlassSurface>

        {/* Right Main Liquid Glass Content Pane */}
        <div className="space-y-6 lg:col-span-9">
          {tab === "overview" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-4">
                <GlassSurface intensity="medium" className="p-5">
                  <div className="text-[10px] tracking-[0.18em] text-[#d9b97c] uppercase">
                    Bookings
                  </div>
                  <div className="font-mono-num mt-2 text-3xl font-semibold text-[#f4efe6]">
                    {bookings.length}
                  </div>
                </GlassSurface>
                <GlassSurface intensity="medium" className="p-5">
                  <div className="text-[10px] tracking-[0.18em] text-emerald-300 uppercase">
                    Confirmed
                  </div>
                  <div className="font-mono-num mt-2 text-3xl font-semibold text-emerald-200">
                    {confirmedCount}
                  </div>
                </GlassSurface>
                <GlassSurface intensity="medium" className="p-5">
                  <div className="text-[10px] tracking-[0.18em] text-[#d9b97c] uppercase">
                    Verified Paid
                  </div>
                  <div className="font-mono-num mt-2 text-xl font-semibold text-[#ecd4a4]">
                    {formatInrExact(totalPaidInr)}
                  </div>
                </GlassSurface>
                <GlassSurface intensity="medium" className="p-5">
                  <div className="text-[10px] tracking-[0.18em] text-[#d9b97c] uppercase">
                    Saved Plans
                  </div>
                  <div className="font-mono-num mt-2 text-3xl font-semibold text-[#f4efe6]">
                    {saved.length}
                  </div>
                </GlassSurface>
              </div>

              {/* Notifications Center */}
              <GlassSurface intensity="medium" className="p-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-[#d9b97c]" />
                    <h3 className="font-display text-2xl font-semibold">
                      Recent Activity &amp; Alerts
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={handleMarkNotificationsRead}
                    className="text-xs text-[#d9b97c] hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="mt-4 space-y-2.5">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-[#f4efe6]/55">No notifications yet.</p>
                  ) : (
                    notifications.slice(0, 6).map((n) => (
                      <div
                        key={n.id}
                        className={cn(
                          "rounded-2xl border p-3.5 text-xs",
                          n.isRead
                            ? "border-white/8 bg-white/[0.02]"
                            : "border-[#d9b97c]/35 bg-[#d9b97c]/10"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2 font-semibold text-[#f4efe6]">
                          <span>{n.title}</span>
                          <span className="font-mono-num text-[10px] text-[#f4efe6]/50">
                            {formatDateTime(n.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1 text-[#f4efe6]/70">{n.body}</p>
                      </div>
                    ))
                  )}
                </div>
              </GlassSurface>
            </div>
          )}

          {tab === "bookings" && (
            <GlassSurface intensity="elevated" className="space-y-5 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-3xl font-semibold">My Bookings</h2>
                  <p className="text-xs text-[#f4efe6]/65">
                    Click any reservation to inspect full details or resume payment.
                  </p>
                </div>
                <Link href="/pre-book">
                  <GlassButton variant="gold" size="sm">
                    New Pre-Booking
                  </GlassButton>
                </Link>
              </div>

              {bookings.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-black/30 p-8 text-center text-sm text-[#f4efe6]/65">
                  No reservations created yet. Explore 3D apartments to start pre-booking.
                </div>
              ) : (
                <div className="space-y-3">
                  {bookings.map((b) => (
                    <div
                      key={b.id}
                      onClick={() => setSelectedBooking(b)}
                      className={cn(
                        "cursor-pointer rounded-2xl border p-4 transition",
                        selectedBooking?.id === b.id
                          ? "border-[#d9b97c]/65 bg-[#d9b97c]/10"
                          : "border-white/10 bg-white/[0.03] hover:border-white/25"
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 font-mono-num text-sm font-bold text-[#ecd4a4]">
                            <span>{b.bookingReference}</span>
                            {b.isDemoBooking && (
                              <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] text-[#f4efe6]/80">
                                DEMO
                              </span>
                            )}
                          </div>
                          <div className="mt-1 text-sm font-medium text-[#f4efe6]">
                            {b.apartmentTypeName || b.apartmentCode}
                            {b.unitCode ? ` — ${b.unitCode}` : ""}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <span className="font-mono-num text-sm font-semibold text-[#f4efe6]">
                            {formatInrExact(b.bookingAmountInr)}
                          </span>
                          <GlassBadge
                            tone={
                              b.status === "confirmed"
                                ? "emerald"
                                : b.status === "failed" || b.status === "cancelled"
                                ? "rose"
                                : "amber"
                            }
                          >
                            {b.status.replace(/_/g, " ")}
                          </GlassBadge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {selectedBooking && (
                <div className="rounded-2xl border border-[#d9b97c]/35 bg-black/45 p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-2xl font-semibold text-[#ecd4a4]">
                      Booking Details &bull; {selectedBooking.bookingReference}
                    </h4>
                    <span className="font-mono-num text-xs text-[#f4efe6]/60">
                      {formatDateTime(selectedBooking.createdAt)}
                    </span>
                  </div>
                  <div className="grid gap-3 text-xs sm:grid-cols-3">
                    <div>
                      <span className="text-[#f4efe6]/50">Applicant</span>
                      <div className="text-[#f4efe6] font-medium">
                        {selectedBooking.applicantName}
                      </div>
                    </div>
                    <div>
                      <span className="text-[#f4efe6]/50">Unit Price (Indicative)</span>
                      <div className="font-mono-num text-[#f4efe6]">
                        {formatInrExact(selectedBooking.indicativeUnitPriceInr)}
                      </div>
                    </div>
                    <div>
                      <span className="text-[#f4efe6]/50">Status</span>
                      <div className="text-[#ecd4a4] uppercase font-semibold">
                        {selectedBooking.status}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <a
                      href={`/api/bookings/${selectedBooking.id}/receipt-pdf`}
                      download
                    >
                      <GlassButton variant="gold" size="sm">
                        <Download className="h-3.5 w-3.5" />
                        <span>Download Bill &amp; Dated Terms (PDF)</span>
                      </GlassButton>
                    </a>
                    {["pending_payment", "failed"].includes(selectedBooking.status) && (
                      <Link href={`/pre-book?bookingId=${selectedBooking.id}`}>
                        <GlassButton variant="glass" size="sm">
                          Complete / Retry Payment
                        </GlassButton>
                      </Link>
                    )}
                    {["pending_payment", "confirmed", "failed"].includes(
                      selectedBooking.status
                    ) && (
                      <GlassButton
                        variant="danger"
                        size="sm"
                        onClick={() => handleCancelBooking(selectedBooking.id)}
                      >
                        {selectedBooking.status === "confirmed"
                          ? "Request Cancellation & Refund"
                          : "Cancel Pre-Booking"}
                      </GlassButton>
                    )}
                  </div>
                </div>
              )}
            </GlassSurface>
          )}

          {tab === "payments" && (
            <GlassSurface intensity="elevated" className="space-y-5 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-3xl font-semibold">
                    Payments &amp; Receipts
                  </h2>
                  <p className="text-xs text-[#f4efe6]/65">
                    Verified payment logs, itemized bills, dated terms PDFs, and refund tracking.
                  </p>
                </div>
                <GlassButton variant="glass" size="sm" onClick={() => window.print()}>
                  <Printer className="h-3.5 w-3.5 text-[#d9b97c]" /> Print
                </GlassButton>
              </div>

              <div className="space-y-3">
                {payments.length === 0 ? (
                  <p className="text-sm text-[#f4efe6]/60">No payment transactions recorded yet.</p>
                ) : (
                  payments.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs"
                    >
                      <div>
                        <div className="font-mono-num text-sm font-semibold text-[#ecd4a4]">
                          {p.receiptNumber || "Unsettled Order"} &bull; {p.bookingReference}
                        </div>
                        <div className="mt-1 font-mono-num text-[11px] text-[#f4efe6]/55">
                          Order: {p.razorpayOrderId} {p.razorpayPaymentId ? `• Pay: ${p.razorpayPaymentId}` : ""}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono-num text-base font-semibold text-[#f4efe6]">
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
                        <a
                          href={`/api/bookings/${p.bookingId}/receipt-pdf`}
                          download
                        >
                          <GlassButton variant="gold" size="sm">
                            <Download className="h-3.5 w-3.5" />
                            <span>Bill &amp; Terms PDF</span>
                          </GlassButton>
                        </a>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {refunds.length > 0 && (
                <div className="space-y-2 pt-3 border-t border-white/10">
                  <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#d9b97c]">
                    Refund Tracker
                  </h4>
                  {refunds.map((rf) => (
                    <div
                      key={rf.id}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-xs"
                    >
                      <span>
                        {rf.bookingReference} &bull; {rf.reason}
                      </span>
                      <span className="font-mono-num text-[#ecd4a4]">
                        {formatInrExact(rf.amountInr)} ({rf.status})
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </GlassSurface>
          )}

          {tab === "saved" && (
            <GlassSurface intensity="elevated" className="space-y-5 p-6">
              <h2 className="font-display text-3xl font-semibold">Saved Residences</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {saved.length === 0 ? (
                  <p className="text-sm text-[#f4efe6]/60">
                    Bookmark residences from the 3D Explorer to compare configurations here.
                  </p>
                ) : (
                  saved.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between rounded-2xl border border-white/12 bg-white/[0.03] p-5"
                    >
                      <div>
                        <div className="text-[10px] font-semibold tracking-[0.18em] text-[#d9b97c] uppercase">
                          {item.apartmentType?.code}
                        </div>
                        <h4 className="font-display mt-1 text-2xl font-semibold text-[#f4efe6]">
                          {item.apartmentType?.name}
                        </h4>
                        <div className="font-mono-num mt-1 text-sm text-[#ecd4a4]">
                          Starting {formatInrExact(item.apartmentType?.startingPriceInr)}
                        </div>
                      </div>
                      <div className="mt-4 flex gap-2">
                        <Link href={`/explorer?type=${item.apartmentType?.code}`} className="flex-1">
                          <GlassButton variant="glass" size="sm" className="w-full">
                            3D View
                          </GlassButton>
                        </Link>
                        <Link href={`/pre-book?type=${item.apartmentType?.code}`} className="flex-1">
                          <GlassButton variant="gold" size="sm" className="w-full">
                            Pre-Book
                          </GlassButton>
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleRemoveSaved(item.apartmentTypeId)}
                          className="rounded-full border border-white/12 px-3 text-xs text-[#f4efe6]/55 hover:text-rose-300 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </GlassSurface>
          )}

          {tab === "enquiries" && (
            <div className="grid gap-6 md:grid-cols-2">
              <GlassSurface intensity="medium" className="space-y-4 p-6">
                <h2 className="font-display text-2xl font-semibold">
                  Your Enquiries &amp; Site Visits
                </h2>
                <div className="space-y-2.5">
                  {initialSiteVisits.map((v) => (
                    <div
                      key={v.id}
                      className="rounded-xl border border-[#d9b97c]/25 bg-[#d9b97c]/8 p-3.5 text-xs"
                    >
                      <div className="font-semibold text-[#ecd4a4]">
                        Site Visit: {v.preferredDate} ({v.preferredSlot})
                      </div>
                      <div className="mt-1 text-[#f4efe6]/70">
                        Guests: {v.visitorsCount} &bull; Status: {v.status}
                      </div>
                    </div>
                  ))}
                  {initialEnquiries.map((eq) => (
                    <div
                      key={eq.id}
                      className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-xs"
                    >
                      <div className="flex justify-between font-semibold text-[#f4efe6]">
                        <span>{eq.preferredChannel.toUpperCase()} Enquiry</span>
                        <span className="text-[#d9b97c] uppercase">{eq.status}</span>
                      </div>
                      <p className="mt-1 text-[#f4efe6]/65">{eq.message || "Callback request"}</p>
                    </div>
                  ))}
                </div>
              </GlassSurface>

              <GlassEnquiryCard
                apartmentTypes={apartmentTypes}
                sourcePage="customer-support"
                title="Direct Concierge Support"
                subtitle="Message your dedicated advisor for booking assistance or customization requests."
              />
            </div>
          )}

          {tab === "profile" && (
            <GlassSurface intensity="elevated" className="p-6 md:p-8">
              <h2 className="font-display text-3xl font-semibold">Customer Profile</h2>
              <form onSubmit={handleSaveProfile} className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-widest text-[#f4efe6]/60">
                    Full Name
                  </label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-widest text-[#f4efe6]/60">
                    Phone
                  </label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-widest text-[#f4efe6]/60">
                    City
                  </label>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-widest text-[#f4efe6]/60">
                    Masked PAN / ID Reference
                  </label>
                  <input
                    value={panMasked}
                    onChange={(e) => setPanMasked(e.target.value)}
                    placeholder="ABCDE****F"
                    className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[10px] uppercase tracking-widest text-[#f4efe6]/60">
                    Correspondence Address
                  </label>
                  <input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2 pt-2">
                  <GlassButton type="submit" variant="gold">
                    Save Profile Updates
                  </GlassButton>
                </div>
              </form>
            </GlassSurface>
          )}
        </div>
      </div>
    </div>
  );
}
