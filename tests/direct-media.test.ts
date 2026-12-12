import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PersonCard } from "@/components/ui/Cards";
import { MediaPreview } from "@/components/admin/MediaPreview";

const src = "https://example.com/storage/headshot.jpg";

describe("direct storage images", () => {
  it.each([
    ["team headshot", createElement(PersonCard, { name: "Team member", photoUrl: src })],
    ["media library preview", createElement(MediaPreview, { src, alt: "Preview", width: 400, height: 400 })],
  ])("bypasses the optimizer for a %s", (_, element) => {
    const html = renderToStaticMarkup(element);
    expect(html).toContain(`src="${src}"`);
    expect(html).not.toContain("/_next/image");
  });
});
