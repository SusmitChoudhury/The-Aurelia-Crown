"use client";

import React, { useState } from "react";
import { X, CalendarCheck2, CheckCircle2 } from "lucide-react";
import { GlassButton, GlassSurface } from "@/components/glass/LiquidGlass";
import type { ApartmentType } from "@/types/domain";

export function SiteVisitModal({
  open,
  onClose,
  apartmentTypes,
}: {
  open: boolean;
  onClose: () => void;
  apartmentTypes: ApartmentType[];
}) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [apartmentTypeId, setApartmentTypeId] = useState(
    apartmentTypes[1]?.id || apartmentTypes[0]?.id || ""
  );
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date(Date.now() + 86400000 * 2);
    return d.toISOString().split("T")[0];
  });
  const [preferredSlot, setPreferredSlot] = useState("11:00 AM – 12:30 PM");
  const [visitorsCount, setVisitorsCount] = useState(2);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/public/site-visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          apartmentTypeId,
          preferredDate,
          preferredSlot,
          visitorsCount,
          notes,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not schedule site visit");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking visit failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-lg">
      <GlassSurface intensity="elevated" className="w-full max-w-lg p-6 md:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold tracking-[0.2em] text-[#d9b97c] uppercase">
              Private Experience Gallery
            </div>
            <h3 className="font-display mt-1 text-3xl font-semibold text-[#f4efe6]">
              Book a Site Visit
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setDone(false);
              onClose();
            }}
            aria-label="Close modal"
            className="liquid-glass-pill flex h-9 w-9 items-center justify-center rounded-full text-[#f4efe6]/80 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {done ? (
          <div className="mt-6 space-y-4 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-6 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-300" />
            <h4 className="font-display text-2xl font-semibold">Visit Requested</h4>
            <p className="text-sm text-[#f4efe6]/75">
              We have logged your private site visit request for{" "}
              <strong className="text-[#ecd4a4]">{preferredDate}</strong> ({preferredSlot}).
            </p>
            <GlassButton
              variant="gold"
              onClick={() => {
                setDone(false);
                onClose();
              }}
            >
              Done
            </GlassButton>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[10px] font-semibold tracking-[0.15em] text-[#f4efe6]/65 uppercase">
                  Full Name
                </label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-semibold tracking-[0.15em] text-[#f4efe6]/65 uppercase">
                  Phone Number
                </label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  placeholder="+91 98XXX XXXXX"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-semibold tracking-[0.15em] text-[#f4efe6]/65 uppercase">
                Email Address
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                placeholder="email@domain.com"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[10px] font-semibold tracking-[0.15em] text-[#f4efe6]/65 uppercase">
                  Preferred Date
                </label>
                <input
                  required
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-semibold tracking-[0.15em] text-[#f4efe6]/65 uppercase">
                  Time Window
                </label>
                <select
                  value={preferredSlot}
                  onChange={(e) => setPreferredSlot(e.target.value)}
                  className="liquid-glass-input w-full rounded-xl bg-[#0e131e] px-3.5 py-2.5 text-sm"
                >
                  <option value="11:00 AM – 12:30 PM">11:00 AM – 12:30 PM</option>
                  <option value="02:30 PM – 04:00 PM">02:30 PM – 04:00 PM</option>
                  <option value="05:00 PM – 06:30 PM (Sunset)">05:00 PM – 06:30 PM (Sunset)</option>
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[10px] font-semibold tracking-[0.15em] text-[#f4efe6]/65 uppercase">
                  Residence Interest
                </label>
                <select
                  value={apartmentTypeId}
                  onChange={(e) => setApartmentTypeId(e.target.value)}
                  className="liquid-glass-input w-full rounded-xl bg-[#0e131e] px-3.5 py-2.5 text-sm"
                >
                  {apartmentTypes.map((apt) => (
                    <option key={apt.id} value={apt.id}>
                      {apt.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-semibold tracking-[0.15em] text-[#f4efe6]/65 uppercase">
                  Guests Count
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={visitorsCount}
                  onChange={(e) => setVisitorsCount(Number(e.target.value))}
                  className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-semibold tracking-[0.15em] text-[#f4efe6]/65 uppercase">
                Special Notes (Optional)
              </label>
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Valet arrival or virtual walkthrough preference"
                className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            {error && (
              <p className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                {error}
              </p>
            )}

            <GlassButton
              type="submit"
              variant="gold"
              className="w-full"
              disabled={submitting}
            >
              <CalendarCheck2 className="h-4 w-4" />
              <span>{submitting ? "Scheduling..." : "Confirm Private Site Visit"}</span>
            </GlassButton>
          </form>
        )}
      </GlassSurface>
    </div>
  );
}
