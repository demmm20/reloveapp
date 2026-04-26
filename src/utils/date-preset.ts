import type { DateRangePreset } from "@/types/catalog";

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}

/**
 * Resolve a preset to a `{ from, to }` window.
 * - `"all"` → empty strings, meaning "no date filter".
 * - `"7d"`/`"30d"`/`"90d"` → relative window ending today.
 * - `"custom"` → caller supplies the dates; this returns empty.
 */
export function presetToRange(preset: DateRangePreset): { from: string; to: string } {
  const today = new Date().toISOString().split("T")[0];
  switch (preset) {
    case "7d":
      return { from: daysAgo(7), to: today };
    case "30d":
      return { from: daysAgo(30), to: today };
    case "90d":
      return { from: daysAgo(90), to: today };
    case "all":
    case "custom":
    default:
      return { from: "", to: "" };
  }
}

export const PRESET_LABELS: Record<DateRangePreset, string> = {
  all: "All time",
  "7d": "Last 7 days",
  "30d": "Last 30 days",
  "90d": "Last 90 days",
  custom: "Custom range",
};
