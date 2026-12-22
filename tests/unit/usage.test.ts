import { describe, expect, it } from "vitest";
import { billed, decide, project, type Usage } from "../../scripts/lib/usage";

const u = (over: Partial<Usage> = {}): Usage => ({ month: "2027-01", minutes: 500, projected: 1200, switched: false, ...over });
describe("usage", () => {
  it("rounds every job up to a full minute and skips unfinished jobs", () =>
    expect(billed([
      { started_at: "2027-01-01T00:00:00Z", completed_at: "2027-01-01T00:01:05Z" },
      { started_at: "2027-01-01T00:00:00Z", completed_at: "2027-01-01T00:00:03Z" },
      { started_at: "2027-01-01T00:00:00Z", completed_at: null },
    ])).toBe(3));
  it("projects to the end of the month, but not from two days", () => {
    expect(project(600, new Date("2027-01-11T00:00:00Z"))).toBe(1860);
    expect(project(300, new Date("2027-01-02T00:00:00Z"))).toBe(300);
  });
  it("switches off above the limit, for a private repository only", () => {
    expect(decide("actions", null, u({ projected: 1601 }), false)).toEqual({ mode: "cloud", switched: true });
    expect(decide("actions", null, u({ projected: 1600 }), false).mode).toBe("actions");
    expect(decide("actions", null, u({ projected: 9000 }), true).mode).toBe("actions");
  });
  it("switches back in a new month, but never undoes the owner's choice", () => {
    const off = u({ switched: true, projected: 1700 });
    expect(decide("cloud", off, u({ projected: 900 }), false)).toEqual({ mode: "cloud", switched: true });
    expect(decide("cloud", off, u({ month: "2027-02", projected: 900 }), false)).toEqual({ mode: "actions", switched: false });
    expect(decide("cloud", u({ month: "2027-01" }), u({ month: "2027-02" }), false).mode).toBe("cloud");
  });
});
