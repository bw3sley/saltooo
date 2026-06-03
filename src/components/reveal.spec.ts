import { describe, expect, it } from "vitest";
import { revealTiming } from "./reveal";

describe("revealTiming", () => {
  it("skips locked positions between flips", () => {
    const timing = revealTiming("CANELA", "PAREDE", false);
    expect(timing.delays).toEqual([0, null, 0.07, null, 0.14, expect.closeTo(0.21)]);
    expect(timing.revealDuration).toBeCloseTo(0.49);
  });

  it("ignores leading locks when timing a single flip", () => {
    expect(revealTiming("PARECE", "PAREDE", false).revealDuration).toBe(0.28);
  });

  it("has no delays for reduced motion or a fully locked row", () => {
    const immediate = { delays: [null, null, null, null], revealDuration: 0 };
    expect(revealTiming("GATO", "RATO", true)).toEqual(immediate);
    expect(revealTiming("RATO", "RATO", false)).toEqual(immediate);
  });
});
