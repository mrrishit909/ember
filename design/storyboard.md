# Storyboard

| t (wall-clock s) | Frame | Shared element forward |
|---|---|---|
| 0.0 | A peaceful forest, no UI, caption "A peaceful forest" | the same `Trees` instanced mesh used post-intro |
| 2.0 | Caption: "Wind moves the trees; the heat rises" | - |
| 4.2 | Caption: "A dry branch snaps. A spark" | - |
| 5.6-8.2 | `state.t` animates 0 to 1 (T+0 to T+15m): the perimeter begins growing downwind, caption "One ember rises, carried downwind" | `state.t`, read by `Terrain`, `Trees`, `Structures` |
| 8.4-10.8 | `state.t` continues 1 to 2 (T+15m to T+1h), caption "It lands and ignites a second patch" | the same perimeter function |
| 11.0-14.0 | `live.rise` animates 0 to 1: the camera rises from ground level to the overhead operational view | the same camera, same look-at target |
| 14.2 | Caption: "The perimeter is visible from above" | - |
| 15.6 | Light mask expands, revealing the HUD at T+15m | the same `--mask` mechanism as every blueprint in this volume |

**Reduced motion** replaces the above with three static captioned frames (Forest, Ignition, Risk map).
