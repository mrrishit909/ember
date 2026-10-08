# QA report

Run on Apple M3 Pro, Chrome (stable), Playwright 1.63, WebGL through SwiftShader. Last full run: 17 e2e passed, 12 unit/API tests passed.

| Matrix row | Covered by | Result |
|---|---|---|
| Intro: first load, skip, reduced motion | demo walk, "reduced motion" test | pass |
| Input: click, keyboard | timeline rail, "keyboard-only" nav test (waits for HUD first) | pass |
| Input: range (wind/speed/dryness) | "terrain actually recolors", "out-of-range clamps natively" | pass |
| Input: toggle (suppression) | "suppression toggle reduces outside-perimeter risk" | pass |
| Input: empty/invalid | idempotent notes POST tested in `apps/api/test/api.test.ts` | pass |
| Terrain/tree/structure colors actually change, not just the table | pixel-sample check | pass |
| Responsive | 375 px: HUD and risk table visible | pass (one size) |
| Motion: reduced | static keyframe list, no GSAP timeline mounted | pass |
| Graphics: success | all WebGL e2e tests | pass |
| Graphics: failure | `?gfx=off` swaps to the poster with zero canvas elements | pass |
| Graphics: slow GPU | SwiftShader median frame 16.7 ms | pass as a bound |
| Visual regression | 5 checkpoints against the poster fallback | pass |
| Performance | `tests/e2e/performance.spec.ts` | pass |

**A real scale bug found during the manual visual check**: instanced trees and structures used a raw scale value without accounting for the scene's 1-unit-per-100-meter convention, so a single house rendered three full scene units tall and filled the camera at the intro's starting distance. Fixed by choosing scale values directly in scene-unit space. No automated test caught this (the e2e suite checks that colors/values change, not absolute object size); worth adding a bounding-box sanity check in a future pass.
