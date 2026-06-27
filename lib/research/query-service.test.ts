import { describe, expect, it } from "vitest";
import { parseResearchPagination, shouldIncludeResearchTotals } from "./query-service";

describe("parseResearchPagination", () => {
  it("uses defaults when params are missing", () => {
    expect(parseResearchPagination(new URLSearchParams())).toEqual({ limit: 100, skip: 0 });
  });

  it("clamps invalid numbers to safe values", () => {
    expect(parseResearchPagination(new URLSearchParams("limit=abc&skip=-10"))).toEqual({ limit: 100, skip: 0 });
  });

  it("caps limit at 500", () => {
    expect(parseResearchPagination(new URLSearchParams("limit=9999&skip=5"))).toEqual({ limit: 500, skip: 5 });
  });
});

describe("shouldIncludeResearchTotals", () => {
  it("does not include totals by default", () => {
    expect(shouldIncludeResearchTotals(new URLSearchParams())).toBe(false);
  });

  it("includes totals only when includeTotals is true", () => {
    expect(shouldIncludeResearchTotals(new URLSearchParams("includeTotals=true"))).toBe(true);
    expect(shouldIncludeResearchTotals(new URLSearchParams("includeTotals=false"))).toBe(false);
  });
});
