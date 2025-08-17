import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Safely parse a value into an integer.
 */
export function asInt(v: unknown): number {
  const n = Number(v);

  if (!Number.isFinite(n)) {
    throw new Error(`Invalid number: ${v}`);
  }

  return Math.trunc(n); // pastikan jadi integer
}

/**
 * Utility untuk merge className Tailwind dengan aman
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
