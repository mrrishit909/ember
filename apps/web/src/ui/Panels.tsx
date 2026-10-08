"use client";
import { useEffect, useMemo, useRef } from "react";
import { minutesAt, structureRiskAt } from "@ember/domain";
import type { Data } from "../data";
import { set, state, STAGES, stageIndex, useStore } from "../store";

const LABELS: Record<string, string> = { t0: "T+0", t15m: "T+15m", t1h: "T+1h", t4h: "T+4h", t12h: "T+12h" };
const go = (t: number) => set({ t, playing: false });

function Controls() {
  const s = useStore();
  return (
    <section aria-labelledby="h-controls"><h2 id="h-controls">Conditions</h2>
      <label className="scrub">Wind dir <input type="range" min={0} max={359} step={1} value={s.windDir} onChange={(e) => set({ windDir: Number(e.target.value) })} data-testid="wind-dir" /><output>{s.windDir}&deg;</output></label>
      <label className="scrub">Wind speed <input type="range" min={0} max={60} step={1} value={s.windSpeed} onChange={(e) => set({ windSpeed: Number(e.target.value) })} data-testid="wind-speed" /><output>{s.windSpeed} kph</output></label>
      <label className="scrub">Dryness <input type="range" min={0} max={100} step={1} value={s.dryness} onChange={(e) => set({ dryness: Number(e.target.value) })} data-testid="dryness" /><output>{s.dryness}%</output></label>
      <button className={`btn ${s.suppression ? "primary" : "ghost"}`} aria-pressed={s.suppression} onClick={() => set({ suppression: !s.suppression })} data-testid="suppression-toggle">{s.suppression ? "Suppression active" : "Suppression off"}</button>
    </section>
  );
}

function Risk({ data }: { data: Data }) {
  const s = useStore(), minutes = minutesAt(s.t);
  const rows = useMemo(() => data.structures.map((st) => ({ st, risk: structureRiskAt(st, minutes, s.windDir, s.windSpeed, s.dryness, s.suppression) })).sort((a, b) => b.risk - a.risk), [data, minutes, s.windDir, s.windSpeed, s.dryness, s.suppression]);
  return (
    <section aria-labelledby="h-risk"><h2 id="h-risk">Structures</h2>
      <table className="obs" data-testid="risk-table"><thead><tr><th>Structure</th><th>Risk</th></tr></thead>
        <tbody>{rows.slice(0, 10).map(({ st, risk }) => <tr key={st.id} className={risk >= 1 ? "on" : ""}><td>{st.name}</td><td data-testid={`risk-${st.id}`}>{Math.round(risk * 100)}%</td></tr>)}</tbody></table>
    </section>
  );
}

function Logbook({ data }: { data: Data }) {
  const s = useStore(), stage = STAGES[Math.round(s.t)], rows = data.log.filter((l) => l.stage === stage), sel = data.log.find((l) => l.id === s.selLog);
  return (
    <section aria-labelledby="h-log"><h2 id="h-log">Incident Log</h2>
      <ul>{rows.map((l) => <li key={l.id}><button className={`row ${l.id === s.selLog ? "on" : ""}`} onClick={() => set({ selLog: l.id })} data-testid={`log-${l.id}`}>{l.text}</button></li>)}</ul>
      {sel && <aside className="note" data-testid="log-detail"><p>{sel.text}</p></aside>}
    </section>
  );
}

export default function Panels({ data }: { data: Data }) {
  const s = useStore(), stage = STAGES[Math.round(s.t)];
  const lock = useRef(0);
  useEffect(() => {
    const onWheel = (e: WheelEvent) => { if ((e.target as Element).closest(".panel,.rail,.intro")) return; const n = performance.now(); if (n - lock.current < 700 || Math.abs(e.deltaY) < 20 || !state.introDone) return; lock.current = n; const i = stageIndex(STAGES[Math.round(state.t)]) + (e.deltaY > 0 ? 1 : -1); if (STAGES[i]) go(i); };
    addEventListener("wheel", onWheel, { passive: true }); return () => removeEventListener("wheel", onWheel);
  }, []);
  return (
    <div className="hud" data-testid="hud">
      <header className="top"><span className="brand">EMBER</span><span className="gauge" data-testid="gauge">{LABELS[stage]}</span>
        <button className="btn ghost" aria-pressed={s.pauseMotion} onClick={() => set({ pauseMotion: !s.pauseMotion })} data-testid="pause-motion">{s.pauseMotion ? "Resume motion" : "Pause motion"}</button></header>
      <nav className="rail" aria-label="Timeline">{STAGES.map((st, i) => <button key={st} className={st === stage ? "on" : ""} aria-current={st === stage ? "page" : undefined} onClick={() => go(i)} data-testid={`nav-${st}`}><b>{LABELS[st]}</b></button>)}</nav>
      <main className="panel" key={stage} tabIndex={-1}>
        <Controls />
        <Risk data={data} />
        <Logbook data={data} />
      </main>
    </div>
  );
}
