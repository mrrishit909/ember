# Asset contract

## tree.glb
Root empty `Tree`. `TreeTrunk`, `TreeTier1..3` share one pivot. The browser instances `TreeTier1`'s geometry alone (one draw call for all 160 trees), colored per-instance by whether that position is currently inside the fire perimeter (smoke) or not (forest green).

## house.glb
Root empty `House`. `HouseBody`, `HouseRoof`, `HouseEmber` share one pivot. The browser instances `HouseBody`'s geometry alone (one draw call for all 18 structures), colored per-instance by live risk (green to gold to ember). `HouseRoof` and `HouseEmber` are kept in the asset for a future higher-fidelity pass; not instanced at runtime.

Both assets are procedural primitive composition from `model/build.py`. Colors are wired via `setColorAt` inside each matrix-setup effect, not gated behind an `instanceColor` null-check in the per-frame loop (the lesson from blueprint 03's deadlock, applied correctly here from the first write).

## A scale bug found and fixed
The first pass set each instance's `scale` to a raw value (1.2 for trees, 3 for houses) without accounting for the scene's unit convention (1 scene unit = 100 m, applied to position via a `U` multiplier but not to scale). The result: a single house rendered three full scene units tall, large enough to engulf the camera at the intro's starting distance. Fixed by picking scale values directly in scene-unit space (0.12 for trees, 0.18 for houses) instead of conflating meters and scene units.
