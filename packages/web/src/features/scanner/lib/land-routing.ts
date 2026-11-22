export const BASIC_LAND_NAMES = [
  "Forest",
  "Island",
  "Mountain",
  "Plains",
  "Swamp",
  "Wastes",
] as const;

export const LAND_MAX_QUANTITY = 999;

export interface LandTarget {
  name: string;
  remaining: number;
  bin: number;
}

export interface LandOverride {
  lands: LandTarget[];
  wasteBin: number;
}

export type LandPlanError = "noLands" | "sharedBin" | "wasteBinClash";

export function validateLandPlan(plan: LandOverride): LandPlanError | null {
  if (plan.lands.length === 0 || plan.lands.some((l) => l.remaining < 1)) {
    return "noLands";
  }
  const bins = plan.lands.map((l) => l.bin);
  if (new Set(bins).size !== bins.length) return "sharedBin";
  if (bins.includes(plan.wasteBin)) return "wasteBinClash";
  return null;
}

export function isLandPlanDone(plan: LandOverride): boolean {
  return plan.lands.every((l) => l.remaining <= 0);
}

export interface LandRouteResult {
  bin: number;
  matched: boolean;
  next: LandOverride;
}

// A card counts only when it matches a land that still has quantity left.
// Everything else, including an unidentified card (name null), goes to waste.
export function routeLandCard(
  plan: LandOverride,
  cardName: string | null,
): LandRouteResult {
  const key = cardName?.trim().toLowerCase();
  const land = key
    ? plan.lands.find((l) => l.remaining > 0 && l.name.toLowerCase() === key)
    : undefined;
  if (!land) return { bin: plan.wasteBin, matched: false, next: plan };
  return {
    bin: land.bin,
    matched: true,
    next: {
      ...plan,
      lands: plan.lands.map((l) =>
        l === land ? { ...l, remaining: l.remaining - 1 } : l,
      ),
    },
  };
}
