// Synthetic EMBER structures and incident log. Deterministic. Not a real fire record.
import { mkdirSync, writeFileSync } from "node:fs";
import { mulberry32 } from "../../packages/domain/src/index.ts";
import type { Structure, LogEntry } from "../../packages/schemas/src/index.ts";

const r = mulberry32(808);
const structures: Structure[] = Array.from({ length: 18 }, (_, i) => {
  const ang = r() * Math.PI * 2, dist = 120 + r() * 650;
  return { id: `struct-${i + 1}`, name: `${i % 3 === 0 ? "Ridge" : i % 3 === 1 ? "Creekside" : "Canyon"} Residence ${i + 1}`, x: Math.sin(ang) * dist, z: Math.cos(ang) * dist };
});
const log: LogEntry[] = [
  { id: "log-1", stage: "t0", text: "Ignition detected. Dispatch en route." },
  { id: "log-2", stage: "t15m", text: "Perimeter established downwind; first evacuation notice issued." },
  { id: "log-3", stage: "t1h", text: "Aerial suppression requested on the eastern flank." },
  { id: "log-4", stage: "t4h", text: "Perimeter crosses the ridge road; closure in effect." },
  { id: "log-5", stage: "t12h", text: "Growth slowing overnight as humidity rises; containment lines holding." },
];
mkdirSync(new URL("../generated", import.meta.url), { recursive: true });
const out = (n: string, v: unknown) => writeFileSync(new URL(`../generated/${n}.json`, import.meta.url), JSON.stringify(v));
out("structures", structures); out("log", log);
console.log(`EMBER seeded: ${structures.length} structures, ${log.length} log entries`);
