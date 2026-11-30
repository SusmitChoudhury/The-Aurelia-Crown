import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format INR currency in exact Indian numbering system (Lakhs / Crores separator).
 * Example: 6000000 -> "₹60,00,000", 15000000 -> "₹1,50,00,000"
 */
export function formatInrExact(amount: number | null | undefined): string {
  if (amount == null || Number.isNaN(amount)) return "Configurable";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Compact Indian luxury notation alongside exact figure:
 * 60,00,000 -> "₹60 Lakh", 1,50,00,000 -> "₹1.50 Cr"
 */
export function formatInrCompact(amount: number | null | undefined): string {
  if (amount == null || Number.isNaN(amount)) return "On Request";
  if (amount >= 10000000) {
    const crores = amount / 10000000;
    return `₹${Number.isInteger(crores) ? crores : crores.toFixed(2)} Cr`;
  }
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(2)} Lakh`;
  }
  return formatInrExact(amount);
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "Pending";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatShortDate(value: string | null | undefined): string {
  if (!value) return "Configurable";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function csvEscape(value: unknown): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
