# Architecture

```
model/build.py ──Blender──> source.blend + exports/{tree,house}.glb + renders/poster.png
model/validate.py ─fresh-scene re-import─> exports/validation.json
data/simulators/generate.ts ──> data/generated/{structures,log}.json (seeded, synthetic)
        │                              │
scripts/copy-assets.ts ──────────> apps/web/public/{data,models,posters}
                                       │
apps/web (Next.js 16 static export) ───┘      apps/api (node:http + ws) serves the same JSON on the book's /v1 contract
   App ─ store (external, useSyncExternalStore) ─ Panels (all DOM) + Scene (R3F canvas) + Intro (GSAP)
packages/domain: fire (wind-elongated perimeter radius, inside/outside test, structure risk with suppression) - pure, tested
packages/schemas: shared types + runtime validators
```

**Scroll represents time**, not page position. `state.t` (0..4, one unit per checkpoint: T+0, T+15m, T+1h, T+4h, T+12h) interpolates continuously (`minutesAt`) between the checkpoints, and wind direction/speed, dryness and a suppression toggle are user-adjustable controls that all feed the same `perimeterRadiusM` function the terrain shader, the tree/structure instance colors, and the risk table all read, so nothing can show a different fire than the numbers describe.

**The perimeter is one formula**, evaluated three times (GLSL in the terrain shader, TypeScript in the tree/structure color loops, TypeScript again in the risk-table component) rather than three independently maintained models; all three copies are the same closed-form expression (`baseRate * minutes^0.75 * windFactor(angle)`), kept in sync by hand since GLSL can't import the TypeScript function directly. Any change to the formula has to be made in all three places, which is a documented maintenance cost of keeping the shader and the domain package decoupled.

**Units.** 1 scene unit = 100 m (`U = 1/100`), applied to every position. Instance *scale* is set directly in scene-unit space (0.12 for trees, 0.18 for houses) rather than being derived from `U`, since the Blender assets' real-world size (about 1-2 m) would be invisible at this scale; see `docs/asset-contract.md` for the bug this caused on the first pass.

**WebGPU.** Ships WebGL2, same reasoning as the rest of the volume. The book's "GPU cellular/field simulation" is implemented as a closed-form shader function, not an actual cellular-automaton simulation running on the GPU.

**Stack substitutions.** Houdini, MapLibre, deck.gl, PostGIS and a Python fire-model backend are named in the book; none are used. The fire-spread model is a closed-form TypeScript/GLSL function, and there is no real-world map layer since the terrain is a synthetic local site, not real geography.

**Budgets** (asserted in `tests/e2e/performance.spec.ts`): tree GLB < 15 KB, house GLB < 15 KB, gzipped JS < 750 KB, draw calls < 40, triangles < 30,000.

**Not built.** A real cellular-automaton or agent-based fire model, MapLibre/deck.gl/PostGIS, a Python backend, auth.
