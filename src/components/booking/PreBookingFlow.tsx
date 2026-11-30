"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Lock,
  CreditCard,
  AlertTriangle,
  ArrowRight,
  Printer,
  ShieldCheck,
  Building,
  FileCheck2,
} from "lucide-react";
import { GlassBadge, GlassButton, GlassSurface } from "@/components/glass/LiquidGlass";
import { FloorPlanSvg } from "@/components/ui/FloorPlanSvg";
import { formatDateTime, formatInrCompact, formatInrExact, cn } from "@/lib/utils";
import type {
  ApartmentType,
  ApartmentUnit,
  BookingRecord,
  PaymentRecord,
  ProjectConfig,
  UserProfile,
} from "@/types/domain";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export function PreBookingFlow({
  project,
  apartmentTypes,
  units,
  initialUser,
  initialTypeCode,
  initialUnitId,
  initialBooking,
}: {
  project: ProjectConfig;
  apartmentTypes: ApartmentType[];
  units: ApartmentUnit[];
  initialUser: UserProfile | null;
  initialTypeCode?: string;
  initialUnitId?: string;
  initialBooking?: BookingRecord | null;
}) {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(initialUser);
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(() => {
    if (initialBooking) {
      return initialBooking.status === "confirmed" ? 5 : 4;
    }
    return 1;
  });

  // Step 1: Configuration & Unit
  const defaultType =
    apartmentTypes.find((a) => a.code === initialTypeCode) ||
    apartmentTypes.find((a) => a.id === initialBooking?.apartmentTypeId) ||
    apartmentTypes[1] ||
    apartmentTypes[0];

  const [selectedTypeId, setSelectedTypeId] = useState<string>(defaultType?.id || "");
  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    initialUnitId || initialBooking?.apartmentUnitId || ""
  );

  // Step 2: Inline Auth when needed
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Step 3: Applicant & Terms
  const [applicantName, setApplicantName] = useState(initialUser?.fullName || "");
  const [applicantEmail, setApplicantEmail] = useState(initialUser?.email || "");
  const [applicantPhone, setApplicantPhone] = useState(initialUser?.phone || "");
  const [coApplicantName, setCoApplicantName] = useState("");
  const [address, setAddress] = useState(initialUser?.address || "");
  const [notes, setNotes] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Step 4 & 5: Locked Booking + Gateway Order + Settlement
  const [activeBooking, setActiveBooking] = useState<BookingRecord | null>(
    initialBooking || null
  );
  const [gatewayOrder, setGatewayOrder] = useState<{
    orderId: string;
    provider: string;
    amountPaise: number;
    keyId: string | null;
    isDemo: boolean;
  } | null>(null);
  const [demoMethod, setDemoMethod] = useState<"demo_upi" | "demo_card" | "demo_netbanking">(
    "demo_upi"
  );
  const [verifiedPayment, setVerifiedPayment] = useState<PaymentRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedType = useMemo(
    () => apartmentTypes.find((a) => a.id === selectedTypeId) || apartmentTypes[0],
    [apartmentTypes, selectedTypeId]
  );

  const unitsForType = useMemo(
    () => units.filter((u) => u.apartmentTypeId === selectedType?.id),
    [units, selectedType?.id]
  );

  const selectedUnit = useMemo(
    () => unitsForType.find((u) => u.id === selectedUnitId) || null,
    [unitsForType, selectedUnitId]
  );

  const indicativeUnitPrice =
    selectedUnit?.listedPriceInr ?? selectedType?.startingPriceInr ?? 6000000;
  const bookingTokenInr =
    selectedUnit?.bookingAmountInr ?? selectedType?.bookingAmountInr ?? 100000;

  async function handleInlineAuth(
    e?: React.FormEvent,
    override?: { email: string; password: string }
  ) {
    if (e) e.preventDefault();
    setError(null);
    setAuthLoading(true);
    try {
      const endpoint = override
        ? "/api/auth/login"
        : authMode === "login"
        ? "/api/auth/login"
        : "/api/auth/register";

      const payload = override
        ? override
        : authMode === "login"
        ? { email: authEmail, password: authPassword }
        : {
            fullName: authName,
            email: authEmail,
            phone: authPhone,
            password: authPassword,
          };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Authentication failed");

      const signedUser: UserProfile = json.user;
      setUser(signedUser);
      setApplicantName(signedUser.fullName || "");
      setApplicantEmail(signedUser.email || "");
      setApplicantPhone(signedUser.phone || "");
      setAddress(signedUser.address || "");
      setStep(3);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not authenticate");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleCreateBooking(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apartmentTypeId: selectedType.id,
          apartmentUnitId: selectedUnit?.id || null,
          applicantName,
          applicantEmail,
          applicantPhone,
          coApplicantName,
          address,
          notes,
          termsAccepted,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to lock reservation");
      setActiveBooking(json.booking);

      // Immediately initialize server-side Razorpay / Demo order
      await initOrderForBooking(json.booking.id);
      setStep(4);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reservation creation failed.");
    } finally {
      setBusy(false);
    }
  }

  async function initOrderForBooking(bookingId: string) {
    const orderRes = await fetch("/api/payments/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId }),
    });
    const orderJson = await orderRes.json();
    if (!orderRes.ok) throw new Error(orderJson.error || "Order creation failed");
    setGatewayOrder(orderJson.order);
    return orderJson.order;
  }

  async function handleDemoPayment(outcome: "success" | "fail") {
    if (!activeBooking) return;
    setError(null);
    setBusy(true);
    try {
      const ord = gatewayOrder || (await initOrderForBooking(activeBooking.id));
      const res = await fetch("/api/payments/demo-authorize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: ord.orderId,
          outcome,
          method: demoMethod,
        }),
      });
      const json = await res.json();
      if (outcome === "fail" || !json.ok) {
        setActiveBooking(json.booking || activeBooking);
        setError(json.error || "Payment declined in Demo Gateway simulator.");
        return;
      }
      setActiveBooking(json.booking);
      setVerifiedPayment(json.payment);
      setStep(5);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment execution error.");
    } finally {
      setBusy(false);
    }
  }

  async function handleLiveRazorpayCheckout() {
    if (!activeBooking) return;
    setError(null);
    setBusy(true);
    try {
      const ord = gatewayOrder || (await initOrderForBooking(activeBooking.id));
      if (ord.isDemo || !ord.keyId || typeof window.Razorpay !== "function") {
        await handleDemoPayment("success");
        return;
      }
      const rzp = new window.Razorpay({
        key: ord.keyId,
        amount: ord.amountPaise,
        currency: "INR",
        name: project.projectName,
        description: `Pre-Booking ${activeBooking.bookingReference}`,
        order_id: ord.orderId,
        prefill: {
          name: activeBooking.applicantName,
          email: activeBooking.applicantEmail,
          contact: activeBooking.applicantPhone,
        },
        handler: async (resp: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const ver = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: resp.razorpay_order_id,
              paymentId: resp.razorpay_payment_id,
              signature: resp.razorpay_signature,
            }),
          });
          const vJson = await ver.json();
          if (ver.ok && vJson.ok) {
            setActiveBooking(vJson.booking);
            setVerifiedPayment(vJson.payment);
            setStep(5);
          } else {
            setError(vJson.error || "Signature verification failed.");
          }
        },
      });
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Razorpay launch error.");
    } finally {
      setBusy(false);
    }
  }

  const stepsMeta = [
    { num: 1, title: "Select Residence" },
    { num: 2, title: "Account" },
    { num: 3, title: "Details & Terms" },
    { num: 4, title: "Payment" },
    { num: 5, title: "Confirmed" },
  ] as const;

  return (
    <div className="space-y-8">
      {/* Liquid Glass Stepper Header */}
      <div className="liquid-glass-pill grid grid-cols-5 gap-1 rounded-3xl p-2 sm:rounded-full">
        {stepsMeta.map((s) => {
          const active = step === s.num;
          const completed = step > s.num;
          return (
            <div
              key={s.num}
              className={cn(
                "flex items-center justify-center gap-2 rounded-2xl px-2 py-2.5 text-center text-[11px] font-medium transition sm:rounded-full",
                active && "liquid-glass-gold-cta font-semibold text-[#090b10]",
                completed && "bg-emerald-500/15 text-emerald-200",
                !active && !completed && "text-[#f4efe6]/55"
              )}
            >
              <span className="font-mono-num hidden h-5 w-5 items-center justify-center rounded-full border border-current text-[10px] sm:inline-flex">
                {completed ? "✓" : s.num}
              </span>
              <span className="truncate">{s.title}</span>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-400/35 bg-rose-950/50 p-4 text-sm text-rose-100 backdrop-blur-md">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
          <div>{error}</div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Active Step Area */}
        <GlassSurface intensity="elevated" className="p-6 md:p-8 lg:col-span-8">
          {/* STEP 1: Select Category & Unit */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <div className="text-[11px] font-semibold tracking-[0.2em] text-[#d9b97c] uppercase">
                  Step 01 &bull; Residence Selection
                </div>
                <h2 className="font-display mt-1 text-3xl font-semibold text-[#f4efe6]">
                  Choose Category &amp; Unit Allocation
                </h2>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {apartmentTypes.map((apt) => {
                  const chosen = apt.id === selectedType.id;
                  return (
                    <button
                      key={apt.id}
                      type="button"
                      onClick={() => {
                        setSelectedTypeId(apt.id);
                        setSelectedUnitId("");
                      }}
                      className={cn(
                        "rounded-2xl border p-4 text-left transition cursor-pointer",
                        chosen
                          ? "border-[#d9b97c] bg-[#d9b97c]/15"
                          : "border-white/12 bg-white/[0.03] hover:border-white/25"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display text-xl font-semibold text-[#f4efe6]">
                          {apt.name}
                        </span>
                        <span className="font-mono-num text-xs font-semibold text-[#ecd4a4]">
                          {formatInrCompact(apt.startingPriceInr)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#f4efe6]/65 line-clamp-2">
                        {apt.tagline}
                      </p>
                      <div className="mt-2 font-mono-num text-[11px] text-[#f4efe6]/55">
                        Starting {formatInrExact(apt.startingPriceInr)}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Inventory Units List across Floors */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold tracking-[0.16em] text-[#d9b97c] uppercase">
                    Select Residence Unit ({selectedType.code} &bull; {unitsForType.length} Units)
                  </label>
                  <GlassBadge tone="champagne">
                    15-Min Priority Inventory Lock
                  </GlassBadge>
                </div>

                <div className="grid max-h-72 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setSelectedUnitId("")}
                    className={cn(
                      "rounded-2xl border p-3.5 text-left text-xs transition cursor-pointer",
                      selectedUnitId === ""
                        ? "border-[#d9b97c] bg-[#d9b97c]/14"
                        : "border-white/12 bg-white/[0.03]"
                    )}
                  >
                    <div className="font-semibold text-[#f4efe6]">
                      Priority Category Allocation
                    </div>
                    <div className="mt-1 text-[#f4efe6]/60">
                      Reserve priority allocation for {selectedType.name}
                    </div>
                  </button>

                  {unitsForType.map((u) => {
                    const unavailable = u.status !== "available";
                    const picked = selectedUnitId === u.id;
                    return (
                      <button
                        key={u.id}
                        type="button"
                        disabled={unavailable}
                        onClick={() => setSelectedUnitId(u.id)}
                        className={cn(
                          "rounded-2xl border p-3.5 text-left text-xs transition",
                          unavailable
                            ? "cursor-not-allowed border-white/5 bg-white/[0.015] opacity-50"
                            : "cursor-pointer",
                          picked
                            ? "border-[#d9b97c] bg-[#d9b97c]/14"
                            : !unavailable && "border-white/12 bg-white/[0.03] hover:border-white/30"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-num font-semibold text-[#f4efe6]">
                            {u.unitCode}
                          </span>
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
                        <div className="mt-1 flex items-center justify-between text-[11px] text-[#f4efe6]/60">
                          <span>{u.floorNumberLabel} &bull; {u.facing || u.towerLabel}</span>
                          <span className="font-mono-num text-[#ecd4a4]">
                            {formatInrExact(u.listedPriceInr ?? selectedType.startingPriceInr)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <FloorPlanSvg
                code={selectedType.code}
                rooms={selectedType.rooms || []}
                selectedRoomKey={null}
                customFloorPlanUrl={selectedType.floorPlanUrl}
              />

              <div className="flex justify-end">
                <GlassButton
                  variant="gold"
                  size="lg"
                  onClick={() => setStep(user ? 3 : 2)}
                >
                  <span>Continue Reservation</span>
                  <ArrowRight className="h-4 w-4" />
                </GlassButton>
              </div>
            </div>
          )}

          {/* STEP 2: Inline Customer Account Sign In / Registration */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <div className="text-[11px] font-semibold tracking-[0.2em] text-[#d9b97c] uppercase">
                  Step 02 &bull; Verified Customer Session
                </div>
                <h2 className="font-display mt-1 text-3xl font-semibold text-[#f4efe6]">
                  Sign In or Register to Hold Residence
                </h2>
              </div>

              <div className="inline-flex rounded-full border border-white/15 bg-black/35 p-1">
                {(["login", "register"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setAuthMode(m)}
                    className={cn(
                      "rounded-full px-5 py-2 text-xs font-medium uppercase tracking-wider transition cursor-pointer",
                      authMode === m
                        ? "bg-[#d9b97c]/25 text-[#ecd4a4]"
                        : "text-[#f4efe6]/65"
                    )}
                  >
                    {m === "login" ? "Existing Buyer" : "New Registration"}
                  </button>
                ))}
              </div>

              <form onSubmit={handleInlineAuth} className="space-y-4">
                {authMode === "register" && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      required
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="Full Name"
                      className="liquid-glass-input rounded-xl px-4 py-3 text-sm"
                    />
                    <input
                      required
                      value={authPhone}
                      onChange={(e) => setAuthPhone(e.target.value)}
                      placeholder="Phone (+91...)"
                      className="liquid-glass-input rounded-xl px-4 py-3 text-sm"
                    />
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="Email Address"
                    className="liquid-glass-input rounded-xl px-4 py-3 text-sm"
                  />
                  <input
                    required
                    type="password"
                    minLength={8}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Password (min 8 chars)"
                    className="liquid-glass-input rounded-xl px-4 py-3 text-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <GlassButton
                    type="button"
                    variant="glass"
                    disabled={authLoading}
                    onClick={() =>
                      handleInlineAuth(undefined, {
                        email: "buyer@edgelab.sample",
                        password: "BuyerDemo@2026",
                      })
                    }
                  >
                    Quick Fill Demo Buyer
                  </GlassButton>

                  <div className="flex gap-2">
                    <GlassButton type="button" variant="glass" onClick={() => setStep(1)}>
                      ← Back
                    </GlassButton>
                    <GlassButton type="submit" variant="gold" disabled={authLoading}>
                      {authLoading
                        ? "Authenticating..."
                        : authMode === "login"
                        ? "Sign In & Continue"
                        : "Register & Continue"}
                    </GlassButton>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* STEP 3: Applicant Information & Booking Terms */}
          {step === 3 && (
            <form onSubmit={handleCreateBooking} className="space-y-5">
              <div>
                <div className="text-[11px] font-semibold tracking-[0.2em] text-[#d9b97c] uppercase">
                  Step 03 &bull; Applicant Details &amp; Lock
                </div>
                <h2 className="font-display mt-1 text-3xl font-semibold text-[#f4efe6]">
                  Confirm Buyer Information &amp; Terms
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] font-semibold tracking-[0.15em] text-[#f4efe6]/65 uppercase">
                    Primary Applicant Name
                  </label>
                  <input
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold tracking-[0.15em] text-[#f4efe6]/65 uppercase">
                    Co-Applicant (Optional)
                  </label>
                  <input
                    value={coApplicantName}
                    onChange={(e) => setCoApplicantName(e.target.value)}
                    placeholder="Spouse / Joint applicant"
                    className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold tracking-[0.15em] text-[#f4efe6]/65 uppercase">
                    Email
                  </label>
                  <input
                    required
                    type="email"
                    value={applicantEmail}
                    onChange={(e) => setApplicantEmail(e.target.value)}
                    className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold tracking-[0.15em] text-[#f4efe6]/65 uppercase">
                    Phone Number
                  </label>
                  <input
                    required
                    value={applicantPhone}
                    onChange={(e) => setApplicantPhone(e.target.value)}
                    className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-semibold tracking-[0.15em] text-[#f4efe6]/65 uppercase">
                  Correspondence Address
                </label>
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Residential or corporate correspondence address"
                  className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-semibold tracking-[0.15em] text-[#f4efe6]/65 uppercase">
                  Notes (Optional)
                </label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Floor preference or financing note"
                  className="liquid-glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                />
              </div>

              {/* Terms Box */}
              <div className="space-y-3 rounded-2xl border border-[#d9b97c]/30 bg-black/40 p-4">
                <div className="text-[11px] font-semibold tracking-[0.15em] text-[#ecd4a4] uppercase">
                  Builder Pre-Booking Terms &amp; Regulatory Notice
                </div>
                <p className="max-h-28 overflow-y-auto text-xs leading-relaxed text-[#f4efe6]/72">
                  {project.bookingTerms}
                </p>
                <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#f4efe6]/90">
                  <input
                    required
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#d9b97c]"
                  />
                  <span>
                    I understand this runs in{" "}
                    <strong>
                      {project.isLivePaymentEnabled ? "LIVE" : "DEMO PAYMENT MODE"}
                    </strong>{" "}
                    and accept the configurable booking terms above.
                  </span>
                </label>
              </div>

              <div className="flex justify-between pt-2">
                <GlassButton type="button" variant="glass" onClick={() => setStep(1)}>
                  ← Back
                </GlassButton>
                <GlassButton type="submit" variant="gold" size="lg" disabled={busy}>
                  <Lock className="h-4 w-4" />
                  <span>
                    {busy ? "Locking Inventory..." : "Lock Residence & Proceed to Payment"}
                  </span>
                </GlassButton>
              </div>
            </form>
          )}

          {/* STEP 4: Razorpay Demo / Live Payment Gateway */}
          {step === 4 && activeBooking && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold tracking-[0.2em] text-[#d9b97c] uppercase">
                    Step 04 &bull; Payment Gateway Verification
                  </div>
                  <h2 className="font-display mt-1 text-3xl font-semibold text-[#f4efe6]">
                    Pre-Booking Checkout ({activeBooking.bookingReference})
                  </h2>
                </div>
                <GlassBadge tone={project.isLivePaymentEnabled ? "emerald" : "amber"}>
                  {project.isLivePaymentEnabled
                    ? "Razorpay Live Checkout"
                    : "DEMO PAYMENT MODE (Zero Charge)"}
                </GlassBadge>
              </div>

              <div className="rounded-2xl border border-[#d9b97c]/30 bg-black/45 p-5">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-[#f4efe6]/55">
                      Payable Booking Token
                    </div>
                    <div className="font-mono-num mt-1 text-2xl font-semibold text-[#ecd4a4]">
                      {formatInrExact(activeBooking.bookingAmountInr)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-[#f4efe6]/55">
                      Server Order ID
                    </div>
                    <div className="font-mono-num mt-1 truncate text-xs text-[#f4efe6]/85">
                      {gatewayOrder?.orderId || "Generating..."}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-[#f4efe6]/55">
                      Inventory Lock Expiry
                    </div>
                    <div className="font-mono-num mt-1 text-xs text-amber-200">
                      {formatDateTime(activeBooking.expiresAt)}
                    </div>
                  </div>
                </div>
              </div>

              {!project.isLivePaymentEnabled && (
                <div className="space-y-4 rounded-2xl border border-white/15 bg-white/[0.04] p-5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#ecd4a4]">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Razorpay Demo Checkout Simulator (HMAC-SHA256 Verified Server-Side)</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#f4efe6]/70">
                    Choose a demo payment rail below. Successful authorization triggers genuine server-side HMAC signature verification before confirming the booking or allocating a receipt. Failed payments accurately record a failed attempt while keeping the unit unlock flow intact.
                  </p>

                  <div className="grid gap-2 sm:grid-cols-3">
                    {(
                      [
                        { id: "demo_upi", label: "UPI / Intent QR" },
                        { id: "demo_card", label: "Corporate / Visa Card" },
                        { id: "demo_netbanking", label: "NEFT / NetBanking" },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setDemoMethod(m.id)}
                        className={cn(
                          "rounded-xl border px-3.5 py-2.5 text-xs font-medium transition cursor-pointer",
                          demoMethod === m.id
                            ? "border-[#d9b97c] bg-[#d9b97c]/18 text-[#ecd4a4]"
                            : "border-white/12 bg-black/30 text-[#f4efe6]/70"
                        )}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <GlassButton
                      type="button"
                      variant="gold"
                      size="lg"
                      disabled={busy}
                      onClick={() => handleDemoPayment("success")}
                    >
                      <CreditCard className="h-4 w-4" />
                      <span>
                        {busy ? "Verifying Signature..." : "Complete Demo Payment & Verify"}
                      </span>
                    </GlassButton>
                    <GlassButton
                      type="button"
                      variant="danger"
                      size="md"
                      disabled={busy}
                      onClick={() => handleDemoPayment("fail")}
                    >
                      Simulate Payment Failure
                    </GlassButton>
                  </div>
                </div>
              )}

              {project.isLivePaymentEnabled && (
                <GlassButton
                  type="button"
                  variant="gold"
                  size="lg"
                  disabled={busy}
                  onClick={handleLiveRazorpayCheckout}
                >
                  <CreditCard className="h-4 w-4" />
                  <span>Proceed to Razorpay Checkout</span>
                </GlassButton>
              )}
            </div>
          )}

          {/* STEP 5: Verified Confirmation & Receipt */}
          {step === 5 && activeBooking && (
            <div className="space-y-6">
              <div className="rounded-3xl border border-emerald-400/35 bg-emerald-500/10 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-10 w-10 text-emerald-300" />
                    <div>
                      <div className="text-[11px] font-semibold tracking-[0.2em] text-emerald-200 uppercase">
                        Server-Verified Reservation
                      </div>
                      <h2 className="font-display text-3xl font-semibold text-[#f4efe6]">
                        Booking Confirmed
                      </h2>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase tracking-widest text-[#f4efe6]/60">
                      Booking Reference
                    </div>
                    <div className="font-mono-num text-xl font-bold text-[#ecd4a4]">
                      {activeBooking.bookingReference}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 rounded-2xl border border-white/12 bg-black/35 p-5 text-sm sm:grid-cols-2">
                <div>
                  <span className="text-xs text-[#f4efe6]/55">Applicant</span>
                  <div className="font-medium text-[#f4efe6]">
                    {activeBooking.applicantName}
                  </div>
                  <div className="text-xs text-[#f4efe6]/65">
                    {activeBooking.applicantEmail}
                  </div>
                </div>
                <div>
                  <span className="text-xs text-[#f4efe6]/55">Receipt Number</span>
                  <div className="font-mono-num font-semibold text-[#ecd4a4]">
                    {verifiedPayment?.receiptNumber || "Available in Dashboard"}
                  </div>
                  <div className="text-xs text-[#f4efe6]/65">
                    Mode: {activeBooking.isDemoBooking ? "Demo Verification" : "Razorpay Live"}
                  </div>
                </div>
                <div>
                  <span className="text-xs text-[#f4efe6]/55">Residence Configuration</span>
                  <div className="font-medium text-[#f4efe6]">
                    {activeBooking.apartmentTypeName || selectedType.name}
                    {activeBooking.unitCode ? ` • ${activeBooking.unitCode}` : ""}
                  </div>
                </div>
                <div>
                  <span className="text-xs text-[#f4efe6]/55">Verified Token Paid</span>
                  <div className="font-mono-num text-lg font-semibold text-emerald-300">
                    {formatInrExact(activeBooking.bookingAmountInr)}
                  </div>
                  <div className="text-[11px] text-[#f4efe6]/55">
                    Terms Accepted: {formatDateTime(activeBooking.termsAcceptedAt || activeBooking.createdAt)}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#d9b97c]/30 bg-[#d9b97c]/8 p-4 text-xs text-[#ecd4a4]">
                Official multi-page PDF bill generated: includes itemized consideration breakdown, verified payment receipt reference, site gallery address, and full dated Terms &amp; Conditions.
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={`/api/bookings/${activeBooking.id}/receipt-pdf`}
                  download
                >
                  <GlassButton type="button" variant="gold" size="lg">
                    <FileCheck2 className="h-4 w-4" />
                    <span>Download Bill &amp; Dated Terms (PDF)</span>
                  </GlassButton>
                </a>
                <Link href="/dashboard">
                  <GlassButton variant="glass" size="lg">
                    <span>Open Customer Dashboard</span>
                  </GlassButton>
                </Link>
                <GlassButton
                  type="button"
                  variant="glass"
                  size="lg"
                  onClick={() => window.print()}
                >
                  <Printer className="h-4 w-4 text-[#d9b97c]" />
                  <span>Print Summary</span>
                </GlassButton>
              </div>
            </div>
          )}
        </GlassSurface>

        {/* Right Persistent Residence & Price Summary Card */}
        <GlassSurface intensity="medium" className="h-fit p-6 lg:col-span-4">
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-[#d9b97c] uppercase">
            <Building className="h-3.5 w-3.5" />
            Reservation Summary
          </div>

          <h3 className="font-display mt-2 text-2xl font-semibold text-[#f4efe6]">
            {selectedType?.name}
          </h3>
          <p className="mt-1 text-xs text-[#f4efe6]/65">{project.projectName}</p>

          <div className="mt-5 space-y-3 border-y border-white/10 py-4 text-xs">
            <div className="flex justify-between">
              <span className="text-[#f4efe6]/60">Configuration</span>
              <span className="font-semibold text-[#f4efe6]">{selectedType?.code}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#f4efe6]/60">Allocation Slot</span>
              <span className="font-mono-num text-[#f4efe6]">
                {selectedUnit ? selectedUnit.unitCode : "Category Priority"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#f4efe6]/60">Indicative Unit Value</span>
              <span className="font-mono-num text-[#f4efe6]">
                {formatInrExact(indicativeUnitPrice)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#f4efe6]/60">Pre-Booking Token</span>
              <span className="font-mono-num text-base font-bold text-[#ecd4a4]">
                {formatInrExact(bookingTokenInr)}
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-2 text-[11px] leading-relaxed text-[#f4efe6]/58">
            <p>
              &bull; Unique booking reference generated with 15-minute inventory lock upon submission.
            </p>
            <p>
              &bull; Bookings never confirm until server cryptographic Razorpay signature verification passes.
            </p>
            <p>
              &bull; Live payments are{" "}
              <strong className="text-[#ecd4a4]">
                {project.isLivePaymentEnabled ? "ENABLED" : "DISABLED (Demo Payment Mode)"}
              </strong>.
            </p>
          </div>
        </GlassSurface>
      </div>
    </div>
  );
}
