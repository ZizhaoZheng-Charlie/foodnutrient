// Unit conversion utilities
// 1 kg = 2.20462 pounds
// 1 pound = 0.453592 kg

export type WeightUnit = "kg" | "lb";

export const KG_TO_LB = 2.20462;
export const LB_TO_KG = 0.453592;

/**
 * Convert kilograms to pounds
 */
export function kgToLb(kg: number): number {
  return kg * KG_TO_LB;
}

/**
 * Convert pounds to kilograms
 */
export function lbToKg(lb: number): number {
  return lb * LB_TO_KG;
}

/**
 * Convert weight value based on unit
 */
export function convertWeight(
  value: number,
  fromUnit: WeightUnit,
  toUnit: WeightUnit
): number {
  if (fromUnit === toUnit) return value;

  if (fromUnit === "kg" && toUnit === "lb") {
    return kgToLb(value);
  } else if (fromUnit === "lb" && toUnit === "kg") {
    return lbToKg(value);
  }

  return value;
}

/**
 * Format weight value with unit
 */
export function formatWeight(value: number, unit: WeightUnit): string {
  return `${value.toFixed(1)} ${unit}`;
}
