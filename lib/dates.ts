/** Fixed locale and zone, so server and browser always render the same text. */
export function monthYear(value: string) {
  return new Date(value).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

export function dateRange(timeline: { startDate: string; endDate: string | null; isCurrent: boolean }) {
  const end = timeline.isCurrent ? "Present" : timeline.endDate ? monthYear(timeline.endDate) : "Date not set";
  return `${monthYear(timeline.startDate)} – ${end}`;
}
