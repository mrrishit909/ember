# Ember: What Does One Wind-Shaped Formula Do to 18 Houses?

A wildfire behavior and community risk digital twin: one wind-elongated perimeter function, evaluated identically in a GLSL terrain shader and two TypeScript instance-color loops, drives the fire's shape, the char state of 160 trees, and the live risk of 18 structures from a single set of adjustable conditions.

- Live demo: https://mrrishit909.github.io/projects/ember/demo/
- Case study: https://mrrishit909.github.io/projects/ember/

## What is real and what is not

Everything is synthetic: the 18 structures and incident log come from a seeded generator, and the fire-spread model is a closed-form function, not a cellular-automaton or agent-based simulation. Not built: a real fire-behavior model, MapLibre/deck.gl/PostGIS, a Python backend, auth.

## What is in the repository

One repository with the whole pipeline.
- A scripted asset: `model/build.py` builds a conifer tree and a house, exports GLBs, renders a poster.
- A domain model: a wind-elongated perimeter radius (grows with time^0.75, scaled by dryness, biased downwind by wind speed), an inside/outside test, and per-structure risk with a suppression discount, all pure and unit-tested.
- A browser runtime where the same perimeter formula is evaluated in a GLSL terrain shader and in two TypeScript instance-color loops (trees, structures), so the burn pattern, the char state and the risk table can never show a different fire from each other.
- An intro that sparks an ember, lets it ignite a second patch, rises the camera, and hands off through a light mask.
- Fallbacks: poster for no WebGL, static keyframes for reduced motion.

## Stack

- Blender 4.5 (Python, headless)
- glTF / GLB
- TypeScript
- Next.js 16 (static export)
- React Three Fiber / three.js
- GLSL perimeter shader
- GSAP
- Node (http + ws)
- OpenAPI 3.1
- Playwright
- 12 unit/API tests, 17 e2e tests

## Run it

Needs Node 24.

```
npm ci
npm run seed        # writes the seeded synthetic data
npm run typecheck
npm test            # unit and API tests
npm run build       # static export of the web app
npm run e2e         # Playwright, needs a build
```

`npm run model` rebuilds the 3D assets with Blender 4.5 in the background; the script expects Blender at `~/Applications/Blender.app`.

`apps/api` serves the same data over HTTP and WebSocket for a future server deployment; the public demo is static and does not use it.

## Documents

- [`docs/architecture.md`](docs/architecture.md)
- [`docs/asset-contract.md`](docs/asset-contract.md)
- [`docs/performance-report.md`](docs/performance-report.md)
- [`docs/qa-report.md`](docs/qa-report.md)
