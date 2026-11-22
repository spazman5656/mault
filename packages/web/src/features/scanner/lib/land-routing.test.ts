import { describe, expect, it } from "vitest";
import {
  BASIC_LAND_NAMES,
  isLandPlanDone,
  routeLandCard,
  validateLandPlan,
  type LandOverride,
} from "./land-routing";

describe("BASIC_LAND_NAMES", () => {
  it("is in RUBWG order with Wastes last", () => {
    expect([...BASIC_LAND_NAMES]).toEqual([
      "Mountain",
      "Island",
      "Swamp",
      "Plains",
      "Forest",
      "Wastes",
    ]);
  });
});

const plan = (): LandOverride => ({
  lands: [
    { name: "Forest", remaining: 2, bin: 1 },
    { name: "Island", remaining: 1, bin: 2 },
  ],
  wasteBin: 9,
});

describe("routeLandCard", () => {
  it("sends a matching land to its bin and decrements it", () => {
    const r = routeLandCard(plan(), "Forest");
    expect(r).toMatchObject({ bin: 1, matched: true });
    expect(r.next.lands[0].remaining).toBe(1);
    expect(r.next.lands[1].remaining).toBe(1);
  });

  it("matches case-insensitively", () => {
    expect(routeLandCard(plan(), "island").bin).toBe(2);
  });

  it("sends other cards to waste without counting", () => {
    const r = routeLandCard(plan(), "Lightning Bolt");
    expect(r).toMatchObject({ bin: 9, matched: false });
    expect(r.next).toEqual(plan());
  });

  it("sends an unidentified card to waste", () => {
    expect(routeLandCard(plan(), null)).toMatchObject({
      bin: 9,
      matched: false,
    });
  });

  it("sends extra lands to waste once a quantity is reached", () => {
    let p = plan();
    p = routeLandCard(p, "Island").next;
    expect(routeLandCard(p, "Island")).toMatchObject({
      bin: 9,
      matched: false,
    });
  });

  it("reports done only when every quantity is reached", () => {
    let p = plan();
    p = routeLandCard(p, "Forest").next;
    p = routeLandCard(p, "Forest").next;
    expect(isLandPlanDone(p)).toBe(false);
    p = routeLandCard(p, "Island").next;
    expect(isLandPlanDone(p)).toBe(true);
  });
});

describe("validateLandPlan", () => {
  it("accepts a valid plan", () => {
    expect(validateLandPlan(plan())).toBeNull();
  });
  it("rejects an empty plan or zero quantity", () => {
    expect(validateLandPlan({ lands: [], wasteBin: 9 })).toBe("noLands");
    const p = plan();
    p.lands[0].remaining = 0;
    expect(validateLandPlan(p)).toBe("noLands");
  });
  it("rejects two lands sharing a bin", () => {
    const p = plan();
    p.lands[1].bin = 1;
    expect(validateLandPlan(p)).toBe("sharedBin");
  });
  it("rejects a land bin equal to the waste bin", () => {
    const p = plan();
    p.wasteBin = 2;
    expect(validateLandPlan(p)).toBe("wasteBinClash");
  });
});
