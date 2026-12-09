/** Event visibility follows its end time, not its registration deadline. */
export function eventHasEnded(
  event: { starts_at: string; ends_at: string | null },
  now: Date,
): boolean {
  return new Date(event.ends_at ?? event.starts_at).getTime() < now.getTime();
}

/** Old event filters are retained when following links to the former hub. */
export function oldEventHubRedirect(view?: string, type?: string): string | null {
  if (!view && !["course", "workshop", "webinar", "mentorship"].includes(type ?? "")) return null;
  const params = new URLSearchParams();
  if (view) params.set("view", view);
  if (type) params.set("type", type);
  return `/events?${params.toString()}`;
}
