import type { DateRangePreset } from "@/types/product";

export const PRESET_LABELS: Record<DateRangePreset, string> = {
  "7d":     "Last 7 days",
  "30d":    "Last 30 days",
  "90d":    "Last 90 days",
  "custom": "Custom range",
};

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}

export function presetToRange(preset: DateRangePreset): { from: string; to: string } {
  const today = new Date().toISOString().split("T")[0];
  switch (preset) {
    case "7d":  return { from: daysAgo(7),  to: today };
    case "30d": return { from: daysAgo(30), to: today };
    case "90d": return { from: daysAgo(90), to: today };
    default:    return { from: "",          to: "" };
  }
}