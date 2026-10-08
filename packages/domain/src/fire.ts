// EMBER: a deterministic synthetic fire-spread model. Not a real fire-behavior prediction.
import { STAGES, STAGE_MINUTES, type Stage, type Structure } from "@ember/schemas";

export function stageAt(t: number): Stage {
  return STAGES[Math.max(0, Math.min(STAGES.length - 1, Math.round(t)))];
}
export function minutesAt(t: number): number {
  const lo = Math.floor(t), hi = Math.min(STAGES.length - 1, Math.ceil(t)), k = t - lo;
  const a = STAGE_MINUTES[STAGES[Math.max(0, Math.min(STAGES.length - 1, lo))]];
  const b = STAGE_MINUTES[STAGES[Math.max(0, Math.min(STAGES.length - 1, hi))]];
  return a + (b - a) * k;
}
/** Perimeter radius (m) at a compass angle (deg, 0 = north/downwind-aligned to windDirDeg) and elapsed minutes.
 * Base spread grows sub-linearly with time (area roughly proportional to t); wind elongates the downwind side and compresses the upwind side; dryness (0..100) scales the base rate. */
export function perimeterRadiusM(angleDeg: number, minutes: number, windDirDeg: number, windSpeedKph: number, drynessPct: number): number {
  if (minutes <= 0) return 0;
  const baseRate = 0.4 + (drynessPct / 100) * 1.6; // m/min^0.75 baseline
  const base = baseRate * Math.pow(minutes, 0.75);
  const rel = (((angleDeg - windDirDeg) % 360) + 360) % 360, da = Math.min(rel, 360 - rel);
  const windFactor = 1 + (windSpeedKph / 40) * Math.cos((da * Math.PI) / 180);
  return Math.max(5, base * windFactor);
}
/** True if a point (x,z) relative to the ignition point at origin is inside the current perimeter. */
export function insidePerimeter(x: number, z: number, minutes: number, windDirDeg: number, windSpeedKph: number, drynessPct: number): boolean {
  const dist = Math.hypot(x, z), angle = (Math.atan2(x, z) * 180) / Math.PI;
  return dist <= perimeterRadiusM(angle, minutes, windDirDeg, windSpeedKph, drynessPct);
}
/** Risk (0..1) for a structure: 1 if already inside the perimeter, otherwise falls off over a 400 m buffer outside it. Suppression (if active) halves risk outside the perimeter. */
export function structureRiskAt(s: Structure, minutes: number, windDirDeg: number, windSpeedKph: number, drynessPct: number, suppression: boolean): number {
  const dist = Math.hypot(s.x, s.z), angle = (Math.atan2(s.x, s.z) * 180) / Math.PI;
  const r = perimeterRadiusM(angle, minutes, windDirDeg, windSpeedKph, drynessPct);
  if (dist <= r) return 1;
  const buffer = 400, outside = Math.min(1, Math.max(0, 1 - (dist - r) / buffer));
  return suppression ? outside * 0.5 : outside;
}
