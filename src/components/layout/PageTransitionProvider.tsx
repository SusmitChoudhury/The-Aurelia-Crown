"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Link, { type LinkProps } from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

interface ZoomPayload {
  imageUrl: string;
  label: string;
}

interface PageTransitionContextValue {
  navigateWithZoom: (href: string, opts?: Partial<ZoomPayload>) => void;
  zoomIntoSection: (sectionId: string, opts?: Partial<ZoomPayload>) => void;
}

const ROUTE_VISUALS: Array<{ match: string; imageUrl: string; label: string }> = [
  { match: "/residences", imageUrl: "/images/warm-living.jpg", label: "Residences & CAD Blueprints" },
  { match: "/explorer", imageUrl: "/images/living-penthouse.jpg", label: "Interactive 3D Sky Studio" },
  { match: "/amenities", imageUrl: "/images/amenities-club.jpg", label: "Amenities & Private Club" },
  { match: "/gallery", imageUrl: "/images/master-suite.jpg", label: "Architectural Gallery" },
  { match: "/location", imageUrl: "/images/sky-gardens.jpg", label: "Site Address & Visit" },
  { match: "/pre-book", imageUrl: "/images/arrival-lobby.jpg", label: "Private Pre-Booking Desk" },
  { match: "/dashboard", imageUrl: "/images/arrival-lobby.jpg", label: "Customer Portal" },
  { match: "/auth", imageUrl: "/images/arrival-lobby.jpg", label: "Member Concierge Access" },
  { match: "/#main-hall", imageUrl: "/images/arrival-lobby.jpg", label: "Entering Grand Main Hall" },
  { match: "/", imageUrl: "/images/hero-tower.jpg", label: "The Aurelia Crown" },
];

export function getRouteZoomVisual(href: string): ZoomPayload {
  const clean = href.split("?")[0] || "/";
  if (href.includes("#main-hall")) {
    return { imageUrl: "/images/arrival-lobby.jpg", label: "Entering Grand Main Hall" };
  }
  const found =
    ROUTE_VISUALS.find((r) => r.match !== "/" && clean.startsWith(r.match)) ||
    ROUTE_VISUALS[ROUTE_VISUALS.length - 1];
  return { imageUrl: found.imageUrl, label: found.label };
}

const PageTransitionContext = createContext<PageTransitionContextValue>({
  navigateWithZoom: () => {},
  zoomIntoSection: () => {},
});

export function usePageZoom() {
  return useContext(PageTransitionContext);
}

export function PageTransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [overlay, setOverlay] = useState<ZoomPayload | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const navigateWithZoom = useCallback(
    (href: string, opts?: Partial<ZoomPayload>) => {
      clearAllTimers();
      const defaults = getRouteZoomVisual(href);
      setOverlay({
        imageUrl: opts?.imageUrl || defaults.imageUrl,
        label: opts?.label || defaults.label,
      });

      const navTimer = window.setTimeout(() => {
        if (href.startsWith("/#") && pathname === "/") {
          const id = href.slice(2);
          document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          router.push(href);
        }
      }, 310);

      const fadeTimer = window.setTimeout(() => {
        setOverlay(null);
      }, 620);

      timersRef.current.push(navTimer, fadeTimer);
    },
    [clearAllTimers, pathname, router]
  );

  const zoomIntoSection = useCallback(
    (sectionId: string, opts?: Partial<ZoomPayload>) => {
      clearAllTimers();
      setOverlay({
        imageUrl: opts?.imageUrl || "/images/arrival-lobby.jpg",
        label: opts?.label || "Entering Grand Main Hall",
      });

      const scrollTimer = window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 300);

      const fadeTimer = window.setTimeout(() => {
        setOverlay(null);
      }, 620);

      timersRef.current.push(scrollTimer, fadeTimer);
    },
    [clearAllTimers]
  );

  return (
    <PageTransitionContext.Provider value={{ navigateWithZoom, zoomIntoSection }}>
      {children}

      <AnimatePresence>
        {overlay && (
          <motion.div
            key="zoom-curtain"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#06090e]"
          >
            <motion.img
              src={overlay.imageUrl}
              alt={overlay.label}
              initial={{ scale: 1.0, opacity: 0.55 }}
              animate={{ scale: 1.32, opacity: 0.92 }}
              exit={{ scale: 1.42, opacity: 0 }}
              transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07090d]/90 via-[#07090d]/40 to-[#07090d]/70" />
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.06 }}
              transition={{ duration: 0.3 }}
              className="relative z-10 rounded-full border border-[#e8cfa0]/45 bg-[#090d16]/75 px-7 py-3 text-center backdrop-blur-xl shadow-2xl"
            >
              <div className="text-[10px] font-semibold tracking-[0.28em] text-[#d9b97c] uppercase">
                The Aurelia Crown
              </div>
              <div className="font-display mt-0.5 text-2xl font-semibold text-[#f4efe6] md:text-3xl">
                {overlay.label}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransitionContext.Provider>
  );
}

export function ZoomLink({
  href,
  imageUrl,
  label,
  onClick,
  children,
  className,
  ...rest
}: LinkProps & {
  href: string;
  imageUrl?: string;
  label?: string;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  children: React.ReactNode;
}) {
  const { navigateWithZoom } = usePageZoom();

  const handleClick: React.MouseEventHandler<HTMLAnchorElement> = (e) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0
    ) {
      return;
    }
    e.preventDefault();
    navigateWithZoom(href, { imageUrl, label });
  };

  return (
    <Link href={href} onClick={handleClick} className={className} {...rest}>
      {children}
    </Link>
  );
}
