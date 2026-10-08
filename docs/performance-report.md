# Performance report

Hardware: Apple M3 Pro laptop, Chrome stable, **software WebGL (SwiftShader)**, 1280 x 800. Command: `node scripts/measure.mjs` after `npm run build` and `node scripts/serve.ts`.

| Measure | Value | Budget |
|---|---|---|
| Transfer (18 requests, uncompressed local server) | 250 KB | n/a |
| JS gzipped (all chunks) | 566 KB | 750 KB |
| tree GLB / house GLB | 9.4 KB / 7.3 KB | 15 / 15 KB |
| Draw calls / triangles / geometries | 3 / 3,098 / 3 | 40 / 30,000 |
| LCP | 3.1 s | none set |
| CLS | 0 | 0.1 |
| Long-task total during load | 2.2 s | none set |
| Median / p95 frame time | 16.7 / 16.8 ms (60 fps, software) | none set |

Only 3 draw calls for the whole scene (terrain, trees, structures), since both instanced groups are a single mesh each regardless of count (160 trees, 18 structures).

Degradation: frame loop pauses when the tab is hidden; `?gfx=off` and WebGL context loss swap to the poster; reduced motion removes the intro timeline and snaps the camera instead of lerping.
