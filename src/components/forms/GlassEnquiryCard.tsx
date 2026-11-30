"use client";

import React, { useState } from "react";
import { Send, CheckCircle2, Phone, MessageSquare } from "lucide-react";
import { GlassButton, GlassSurface } from "@/components/glass/LiquidGlass";
import type { ApartmentType } from "@/types/domain";

export function GlassEnquiryCard({
  apartmentTypes,
  sourcePage = "home-hero",
  title = "Private Consultation",
  subtitle = "Leave your details for a curated architectural walkthrough & pricing dossier.",
}: {
  apartmentTypes: ApartmentType[];
  sourcePage?: string;
  title?: string;
  subtitle?: string;
}) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [apartmentTypeId, setApartmentTypeId] = useState(
    apartmentTypes[1]?.id || apartmentTypes[0]?.id || ""
  );
  const [preferredChannel, setPreferredChannel] = useState<
    "whatsapp" | "phone" | "email"
  >("whatsapp");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/public/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          apartmentTypeId,
          preferredChannel,
          message,
          sourcePage,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to submit enquiry");
      setSubmittedId(json.enquiry.id);
      setFullName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit enquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <GlassSurface intensity="elevated" className="p-6 md:p-7">
      <div className="space-y-1.5">
        <div className="text-[11px] font-semibold tracking-[0.22em] text-[#d9b97c] uppercase">
          Concierge Desk
        </div>
        <h3 className="font-display text-2xl font-semibold text-[#f4efe6]">
          {title}
        </h3>
        <p className="text-xs leading-relaxed text-[#f4efe6]/70">{subtitle}</p>
      </div>

      {submittedId ? (
        <div className="mt-6 space-y-4 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-5 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-300" />
          <div className="text-sm font-medium text-[#f4efe6]">
            Consultation Logged
          </div>
          <p className="text-xs text-[#f4efe6]/75">
            Your enquiry has been recorded and routed to the builder sales desk.
          </p>
          <GlassButton
            variant="glass"
            size="sm"
            onClick={() => setSubmittedId(null)}
          >
            Submit Another Request
          </GlassButton>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div>
            <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-[#f4efe6]/65 uppercase">
              Full Name
            </label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Rohan Kapoor"
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-[#f4efe6]/65 uppercase">
                Email
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-[#f4efe6]/65 uppercase">
                Phone / WhatsApp
              </label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXX XXXXX"
                className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-[#f4efe6]/65 uppercase">
                Interested In
              </label>
              <select
                value={apartmentTypeId}
                onChange={(e) => setApartmentTypeId(e.target.value)}
                className="liquid-glass-input w-full rounded-xl bg-[#0e131e] px-3.5 py-2.5 text-sm"
              >
                {apartmentTypes.map((apt) => (
                  <option key={apt.id} value={apt.id} className="bg-[#0e131e]">
                    {apt.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-[#f4efe6]/65 uppercase">
                Callback Channel
              </label>
              <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/12 bg-black/35 p-1">
                {(
                  [
                    { id: "whatsapp", icon: MessageSquare, label: "WA" },
                    { id: "phone", icon: Phone, label: "Call" },
                    { id: "email", icon: Send, label: "Mail" },
                  ] as const
                ).map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setPreferredChannel(ch.id)}
                    className={`rounded-lg py-1.5 text-[11px] font-medium transition cursor-pointer ${
                      preferredChannel === ch.id
                        ? "bg-[#d9b97c]/25 text-[#ecd4a4]"
                        : "text-[#f4efe6]/60 hover:text-white"
                    }`}
                  >
                    {ch.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-[#f4efe6]/65 uppercase">
              Notes
            </label>
            <textarea
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Preferred wing, callback timing, or customization query..."
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2 text-sm"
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
            <Send className="h-3.5 w-3.5" />
            <span>{submitting ? "Sending Request..." : "Request Private Callback"}</span>
          </GlassButton>
        </form>
      )}
    </GlassSurface>
  );
}
