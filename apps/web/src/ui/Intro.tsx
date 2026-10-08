"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { live, set, state, useStore } from "../store";

// Steps follow blueprint section 2: 0 peaceful forest, 1 wind/heat, 2 spark, 3 ember rises, 4 ignites, 5 camera rockets up, 6 perimeter visible, 7 transforms to interface.
export default function Intro({ onDone }: { onDone: () => void }) {
  const s = useStore();
  const [caption, setCaption] = useState("");
  const mask = useRef<HTMLDivElement>(null), root = useRef<HTMLDivElement>(null), tl = useRef<gsap.core.Timeline | null>(null);

  const finish = (instant: boolean) => {
    tl.current?.kill(); document.documentElement.style.setProperty("--mask", "200%"); live.rise = 1;
    set({ introDone: true, introStep: 99, t: 1 });
    if (instant && root.current) root.current.style.display = "none";
    onDone();
  };

  useEffect(() => {
    if (s.reduced) return;
    gsap.ticker.lagSmoothing(0);
    const t = gsap.timeline({ defaults: { ease: "power1.inOut" }, onComplete: () => finish(false) });
    tl.current = t;
    const rise = { v: 0 }, clock = { v: 0 };
    t.call(() => { set({ introStep: 0, t: 0 }); setCaption("A peaceful forest."); }, [], 0)
      .call(() => { set({ introStep: 1 }); setCaption("Wind moves the trees; the heat rises."); }, [], 2)
      .call(() => { set({ introStep: 2 }); setCaption("A dry branch snaps. A spark."); }, [], 4.2)
      .call(() => { set({ introStep: 3, t: 0.2 }); setCaption("One ember rises, carried downwind."); }, [], 5.6)
      .to(clock, { v: 1, duration: 2.6, onUpdate: () => set({ t: clock.v }) }, 5.6)
      .call(() => { set({ introStep: 4 }); setCaption("It lands and ignites a second patch."); }, [], 8.4)
      .to(clock, { v: 2, duration: 2.4, onUpdate: () => set({ t: clock.v }) }, 8.4)
      .call(() => { set({ introStep: 5 }); setCaption("The camera rises."); }, [], 11)
      .to(rise, { v: 1, duration: 3, onUpdate: () => { live.rise = rise.v; } }, 11)
      .call(() => { set({ introStep: 6 }); setCaption("The perimeter is visible from above."); }, [], 14.2)
      .call(() => { set({ introStep: 7, t: 1 }); setCaption(""); }, [], 15.6)
      .to({ v: 0 }, { v: 160, duration: 1.8, ease: "power2.inOut", onUpdate: function () { document.documentElement.style.setProperty("--mask", `${this.targets()[0].v}%`); } }, 15.6);
    return () => { t.kill(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.reduced]);

  if (s.introDone && !s.reduced) return null;
  if (s.reduced) {
    const frames = [["Forest", "Wind moves the trees; a dry branch snaps and sparks."], ["Ignition", "One ember rises downwind and lands, igniting a second patch."], ["Risk map", "The camera rises; the fire perimeter becomes the operational risk map."]];
    return (
      <div className="intro intro-static" ref={root} role="dialog" aria-label="Opening story" data-testid="intro">
        <ol>{frames.map(([d, c], i) => <li key={i}><b>{d}</b> {c}</li>)}</ol>
        <button className="btn primary" onClick={() => finish(true)} data-testid="skip-intro">Enter the risk map</button>
      </div>
    );
  }
  return (
    <div className="intro" ref={root} data-testid="intro" data-step={s.introStep}>
      <div className="intro-dark" style={{ opacity: s.introStep === 0 ? 1 : 0 }} />
      <p className="caption" role="status">{caption}</p>
      <button className="btn skip" onClick={() => { const t = tl.current; if (t && t.time() < 15.6) { live.rise = 1; set({ t: 1 }); t.seek(15.6); } else finish(false); }} data-testid="skip-intro" autoFocus>Skip intro</button>
      <div className="light-mask" ref={mask} aria-hidden />
    </div>
  );
}
