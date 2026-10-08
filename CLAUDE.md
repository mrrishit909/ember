# EMBER

Wildfire behavior, community risk and resilience digital twin (blueprint 08, Advanced Engineering Build Book Vol. VIII). Ash/smoke/ember/aerial intelligence. The public site is static; the Blender asset is scripted.

- Build the asset: `npm run model` (needs Blender 4.5 at ~/Applications). Then `node scripts/copy-assets.ts`.
- Data: `npm run seed` (deterministic, synthetic). Tests: `npm test` (domain + API), `npm run e2e` after `npm run build`.
- Scroll represents time: T+0, T+15m, T+1h, T+4h, T+12h. Wind, dryness, suppression line and ignition point are user-adjustable and all feed the same perimeter function.
- Multi-agent is the DEVELOPMENT process (see .claude/agents); the product contains no agents.
- Everything in the UI is a synthetic fire-spread model. Do not present it as a real fire prediction.
