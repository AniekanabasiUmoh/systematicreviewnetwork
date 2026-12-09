import { describe, expect, it } from "vitest";
import { teamSchema } from "@/lib/actions/admin-schemas";
import { textValue } from "@/components/admin/FormFields";

const profile = { name: "Team member", group: "executive" };

describe("team profile visibility", () => {
  it("converts the editor's visible and hidden selections to booleans", () => {
    expect(teamSchema.parse({ ...profile, is_public: "true" }).is_public).toBe(true);
    expect(teamSchema.parse({ ...profile, is_public: "false" }).is_public).toBe(false);
  });

  it("defaults existing integrations to visible and rejects invalid selections", () => {
    expect(teamSchema.parse(profile).is_public).toBe(true);
    expect(teamSchema.safeParse({ ...profile, is_public: "maybe" }).success).toBe(false);
  });

  it("renders stored booleans as the matching select values", () => {
    expect(textValue(true)).toBe("true");
    expect(textValue(false)).toBe("false");
  });
});
