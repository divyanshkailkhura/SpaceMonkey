import { DEFAULT_LOCATION } from "@/constants";
import type { ObserverLocation } from "@/types";

export const LOCATION_STORAGE_KEY = "spacemonkey-location";

/** The place saved by the star map, or null when the visitor has not chosen one. */
export function readSavedLocation(): ObserverLocation | null {
  if (typeof window === "undefined") return null;
  try {
    const parsed = JSON.parse(localStorage.getItem(LOCATION_STORAGE_KEY) ?? "null");
    if (
      typeof parsed?.latitude === "number" &&
      typeof parsed.longitude === "number" &&
      typeof parsed.name === "string"
    ) {
      return { ...parsed, altitude: parsed.altitude ?? DEFAULT_LOCATION.altitude };
    }
  } catch {}
  return null;
}
