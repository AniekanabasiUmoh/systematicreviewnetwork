import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SortableList } from "@/components/admin/SortableList";

vi.mock("@/lib/actions/admin-content", () => ({
  reorderResource: vi.fn(),
}));

describe("reorderable admin lists", () => {
  it.each(["team", "partners"] as const)("keeps %s rows editable", (resource) => {
    const html = renderToStaticMarkup(createElement(SortableList, {
      resource,
      initialItems: [{ id: "row-1", label: "Example profile" }],
    }));

    expect(html).toContain(`href="/admin/${resource}/row-1"`);
    expect(html).toContain('aria-label="Edit Example profile"');
    expect(html).toContain("Move up");
    expect(html).toContain("Save order");
  });
});
