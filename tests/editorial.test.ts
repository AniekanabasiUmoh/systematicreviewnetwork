import { describe, expect, it } from "vitest";
import { eventHasEnded, oldEventHubRedirect } from "@/lib/editorial";
import { newsSchema } from "@/lib/actions/admin-schemas";

describe("separate events and editorial sections", () => {
  it("keeps future and ongoing events visible independently of registration", () => {
    const now = new Date("2026-12-09T12:00:00Z");
    expect(eventHasEnded({ starts_at: "2026-12-10T12:00:00Z", ends_at: null }, now)).toBe(false);
    expect(eventHasEnded({ starts_at: "2026-12-08T12:00:00Z", ends_at: "2026-12-10T12:00:00Z" }, now)).toBe(false);
    expect(eventHasEnded({ starts_at: "2026-12-08T12:00:00Z", ends_at: null }, now)).toBe(true);
  });

  it("preserves old event filter links without redirecting the blog", () => {
    expect(oldEventHubRedirect(undefined, "webinar")).toBe("/events?type=webinar");
    expect(oldEventHubRedirect("past", "course")).toBe("/events?view=past&type=course");
    expect(oldEventHubRedirect()).toBeNull();
  });

  it("accepts editor categories and defaults old articles to news", () => {
    const article = { title: "Update", slug: "update" };
    expect(newsSchema.parse(article).category).toBe("news");
    for (const category of ["news", "call", "blog"]) {
      expect(newsSchema.safeParse({ ...article, category }).success).toBe(true);
    }
    expect(newsSchema.safeParse({ ...article, category: "event" }).success).toBe(false);
  });
});
