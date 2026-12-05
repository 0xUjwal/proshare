# ProShare interface

ProShare is a direct browser-to-browser sharing utility. Its interface should feel quiet, precise, and approachable. Use a muted teal accent and two offset file tabs as the mark; use graphite surfaces so room codes, actions, and file progress carry the emphasis.

## Design decisions

- A 1120px content area with a compact header and persistent Share files / My devices navigation.
- An asymmetric introduction followed by a single send/receive workspace. Custom codes remain available under an expandable control.
- Self-hosted Epilogue Variable sets the interface; JetBrains Mono Variable distinguishes room codes. Only the Latin normal WOFF2 subsets ship, with no third-party font requests.
- A 4px spacing rhythm, 8px controls, 16px panels, and neutral hairline borders.
- Teal marks the primary action and code emphasis. Green, amber, and red communicate actual connection or transfer states.
- Local validation appears beside the relevant field. Inputs have accessible names, file pickers support keyboard access, and focus rings remain visible.
- Motion is limited to short feedback and one content entrance; reduced-motion preferences disable it. Transfer progress uses a transform instead of animating layout.

## References and attribution

The refinement follows [unslop](https://github.com/heydamir/unslop) by [Damir Sokolovsky](https://x.com/heydamir), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Its audit and pass sequence informed the spacing, color, icon, copy, type, layout, detail, and motion work.

[Uizze's public guidance](https://uizze.com/docs) informed the focus on the primary task, preserving behavior, and reviewing the rendered interface. Uizze's authenticated reference and material services were not connected; no private library assets were used.

## Verification

Build with `npm run build`, lint with `npm run lint`, and run the existing protocol and utility tests with `node --import tsx --test tests/*.test.mts`.

The headline uses unequal-size lines in one strong color. The feature section gives the matching-code example more space than the two supporting notes. Phosphor duotone icons replace the previous thin-stroke set. Alternative mark directions: a paired-device connector, or opposing transfer arrows. The chosen file tabs also appear in the favicon.

## Taste skill refinement

Software utility; primary action: Create a room. [Taste Skill](https://github.com/Leonxlnx/taste-skill) informed the Epilogue / JetBrains Mono pairing, direct instructions, restrained icon system, and browser review. Voice: concise, practical instructions that name the next action. Existing graphite and muted teal colors take precedence over its random palette. The requested compact layout and asymmetric feature hierarchy take precedence over full-screen sections, decorative effects, and prescribed kit markup. No stock photography, invented facts, placeholder contacts, or generated imagery were added.

Gate result: **GATE: FAIL 38 (round 1 of 3)**. This is not a gate-certified design. Open findings concern hero-fill, flush, no-visual, button-styles, cta, copy-headings, heading-scale, off-grid, links, section-tile, moment-none, hero-screen, section-height, one-section, one-heading, container-edges, and container. These include full-screen heights, required kit wrappers/effects, repeated calls to action, uniform headings/buttons, and hash-router links mistaken for missing anchors. They remain documented rather than changing the user-requested layout to the skill's marketing template. No checker waivers were applied. The checker also skipped source scans of oversized Vite development bundles; the production build is tree-shaken. The gate reported 18 advisory warnings; retain the compact spacing, contextual type hierarchy and action placement for the same reasons. No performance certification is claimed.

Functional validation: 38 protocol/utility/ICE tests pass. Forced TURN-only browser testing completed room approval, verification, file integrity/download, and text exchange using the deployment's existing relay service. Async credential cancellation and service-error handling were checked. Desktop and mobile screenshots document the final interface.

Final review corrected the mobile join-button wrapping, separated the transfer heading from its helper line, and enlarged the logo link to a 44px touch target. The browser checker found no text collision or clipping. Build passes; lint reports six React warnings (no errors).
