export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

/** Parse lastUpdated field (bisa string ISO atau timestamp number) */
export function parseLastUpdated(value: string | number): Date {
  if (typeof value === "number") return new Date(value);
  const d = new Date(value);
  return isNaN(d.getTime()) ? new Date() : d;
}