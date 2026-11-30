"use client";

import React, { useMemo, useState } from "react";
import { Expand, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GalleryImage } from "@/types/domain";

export function GalleryPageClient({ gallery }: { gallery: GalleryImage[] }) {
  const [filter, setFilter] = useState<string>("all");
  const [lightbox, setLightbox] = useState<GalleryImage | null>(null);

  const filtered = useMemo(
    () => (filter === "all" ? gallery : gallery.filter((g) => g.category === filter)),
    [gallery, filter]
  );

  return (
    <div className="space-y-8">
      <div className="liquid-glass-pill inline-flex flex-wrap rounded-full p-1">
        {(
          [
            { id: "all", label: "All Media" },
            { id: "exterior", label: "Exteriors" },
            { id: "interior", label: "Interiors" },
            { id: "amenity", label: "Amenities" },
            { id: "lifestyle", label: "Lifestyle" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-medium transition cursor-pointer",
              filter === tab.id
                ? "liquid-glass-gold-cta font-semibold text-[#090b10]"
                : "text-[#f4efe6]/78 hover:text-white"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightbox(item)}
            className="liquid-glass group relative overflow-hidden rounded-3xl p-2 text-left transition hover:-translate-y-1 hover:border-[#d9b97c]/55 cursor-pointer"
          >
            <div className="relative h-64 overflow-hidden rounded-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.imageUrl}
                alt={item.title}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
              <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/60 text-[#f4efe6] opacity-0 backdrop-blur-md transition group-hover:opacity-100">
                <Expand className="h-3.5 w-3.5" />
              </span>
              <div className="absolute bottom-4 left-4 right-4">
                <div className="text-[10px] tracking-[0.18em] text-[#d9b97c] uppercase">
                  {item.category}
                </div>
                <div className="font-display text-xl font-semibold text-[#f4efe6]">
                  {item.title}
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-[#f4efe6]/70">{item.caption}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl"
          onClick={() => setLightbox(null)}
        >
          <div
            className="liquid-glass-elevated relative w-full max-w-4xl overflow-hidden rounded-3xl p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close lightbox"
              className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/75 text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightbox.imageUrl}
              alt={lightbox.title}
              className="max-h-[75vh] w-full rounded-2xl object-cover"
            />
            <div className="p-4">
              <div className="text-[11px] tracking-[0.18em] text-[#d9b97c] uppercase">
                {lightbox.category}
              </div>
              <div className="font-display text-2xl font-semibold text-[#f4efe6]">
                {lightbox.title}
              </div>
              <p className="mt-1 text-sm text-[#f4efe6]/72">{lightbox.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
