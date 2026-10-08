# Art direction

## Concept: ash, smoke, ember, aerial intelligence

1. **Chosen - Aerial incident command.** Charcoal and ash tones for the unburned/at-rest state, ember and fire-gold reserved for the active perimeter and high-risk structures, Emergency White only for critical alerts. Reference: wildfire incident-command dashboards and aerial reconnaissance overlays.
2. Rejected - a literal flame/particle-heavy look: the book explicitly asks for "stylized and physically inspired, not game-like," so flame particle systems were rejected in favor of the closed-form perimeter shader.
3. Rejected - uniform red for all risk levels: tested, but it couldn't distinguish a structure likely to catch from one merely near the smoke; the green-to-gold-to-ember HSL ramp reads as a continuous scale instead of a binary alarm.

## Palette (from the blueprint, used verbatim)
Charcoal `#11100F`, Ash `#8C8982`, Smoke `#34312E`, Ember `#F04A23`, Fire Gold `#FFB33A`, Forest `#233A29`, Emergency White `#F1EEE7`.

## Typography
System sans, bold uppercase for the active stage marker (matching the volume's incident-report register from CITADEL, deliberately echoed since both are emergency-operations products), gold readouts for live numbers.

## Component grammar
1px hairline borders, no rounded corners, a translucent smoke-tinted panel background rather than CITADEL's blueprint-navy, keeping the two emergency-themed blueprints visually related but distinct.
