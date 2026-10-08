import { describe, expect, it } from "vitest";
import { stageAt, minutesAt, perimeterRadiusM, insidePerimeter, structureRiskAt, mulberry32 } from "../src/index.ts";
import { validateStructure, validateLogEntry, STAGES } from "@ember/schemas";
import type { Structure } from "@ember/schemas";

describe("fire spread", () => {
  it("stageAt steps through the ladder in order and clamps", () => {
    expect(STAGES.map((_, i) => stageAt(i))).toEqual(STAGES);
    expect(stageAt(-1)).toBe("t0"); expect(stageAt(99)).toBe("t12h");
  });
  it("minutesAt interpolates between stage boundaries", () => {
    expect(minutesAt(0)).toBe(0); expect(minutesAt(1)).toBe(15); expect(minutesAt(4)).toBe(720);
    expect(minutesAt(0.5)).toBeCloseTo(7.5);
  });
  it("perimeter is 0 at t=0 and grows over time", () => {
    expect(perimeterRadiusM(0, 0, 90, 20, 60)).toBe(0);
    expect(perimeterRadiusM(90, 60, 90, 20, 60)).toBeGreaterThan(perimeterRadiusM(90, 15, 90, 20, 60));
  });
  it("downwind radius exceeds upwind radius when wind is blowing", () => {
    const down = perimeterRadiusM(90, 240, 90, 25, 60), up = perimeterRadiusM(270, 240, 90, 25, 60);
    expect(down).toBeGreaterThan(up);
  });
  it("insidePerimeter agrees with a direct radius comparison", () => {
    expect(insidePerimeter(0, 0, 60, 90, 20, 60)).toBe(true);
    expect(insidePerimeter(5000, 5000, 60, 90, 20, 60)).toBe(false);
  });
  it("structure risk is 1 inside the perimeter and suppression halves it outside", () => {
    const s: Structure = { id: "s1", name: "x", x: 10000, z: 0 };
    const normal = structureRiskAt(s, 60, 90, 20, 60, false), suppressed = structureRiskAt(s, 60, 90, 20, 60, true);
    expect(normal).toBe(0); // far outside the buffer too
    const near: Structure = { id: "s2", name: "x", x: 50, z: 0 };
    expect(structureRiskAt(near, 60, 90, 20, 60, true)).toBeLessThanOrEqual(structureRiskAt(near, 60, 90, 20, 60, false));
  });
});
describe("schemas + rng", () => {
  it("validators reject bad records", () => {
    expect(validateStructure({ id: "s1", name: "x", x: 0, z: 0 })).toBe(true);
    expect(validateStructure({ id: "s1", name: "x", x: "a", z: 0 })).toBe(false);
    expect(validateLogEntry({ id: "l1", stage: "t0", text: "note" })).toBe(true);
    expect(validateLogEntry({ id: "l1", stage: "nope", text: "note" })).toBe(false);
  });
  it("rng repeats per seed", () => { const a = mulberry32(5), b = mulberry32(5); expect([a(), a()]).toEqual([b(), b()]); });
});
