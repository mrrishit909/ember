// EMBER: shared types + runtime validators.
export const STAGES = ["t0", "t15m", "t1h", "t4h", "t12h"] as const;
export type Stage = (typeof STAGES)[number];
export const STAGE_MINUTES: Record<Stage, number> = { t0: 0, t15m: 15, t1h: 60, t4h: 240, t12h: 720 };
export type Structure = { id: string; name: string; x: number; z: number };
export type LogEntry = { id: string; stage: Stage; text: string };

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
export function validateStructure(r: unknown): r is Structure {
  const o = r as Structure;
  return !!o && typeof o.id === "string" && [o.x, o.z].every(isNum);
}
export function validateLogEntry(r: unknown): r is LogEntry {
  const o = r as LogEntry;
  return !!o && typeof o.id === "string" && STAGES.includes(o.stage) && typeof o.text === "string";
}
