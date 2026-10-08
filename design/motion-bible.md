# Motion bible

## Easing and durations
- Camera: exponential smoothing (`1 - exp(-dt * 2.4)`).
- Intro: `power1.inOut` throughout, with the time-ramp beats using default easing (a slight acceleration feels like the fire gaining momentum, consistent with EMBER's wind-driven spread).

## Camera rules
- The intro's rise and the post-intro overhead view share the same vertical axis and look-at target (the ignition point at the origin).

## Scroll mapping
- Wheel over the stage steps one time checkpoint per gesture (rate-limited 700ms).
- Wind direction, wind speed, dryness and the suppression toggle are not navigation controls; they are simulation inputs that reshape the perimeter at whatever checkpoint is currently selected.

## Reduced-motion equivalents
- Intro: three static captioned frames.
- Post-intro: camera lerp becomes an instant snap.

## Purpose audit
Every rendered color (terrain burn state, tree char state, structure risk) maps to the same `perimeterRadiusM`/`structureRiskAt` functions the HUD reads. No decorative-only animation exists in this product.
