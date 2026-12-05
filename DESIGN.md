# ProShare interface

ProShare is a direct browser-to-browser sharing utility. Its interface should feel quiet, precise, and approachable. Keep the purple P mark and accent; use graphite surfaces so room codes, actions, and file progress carry the emphasis.

## Design decisions

- A 1120px content area with a compact header and persistent Share files / My devices navigation.
- An asymmetric introduction followed by a single send/receive workspace. Custom codes remain available under an expandable control.
- System typography avoids fetching third-party fonts. Display headings use medium weight; six-digit room codes use tabular monospace.
- A 4px spacing rhythm, 8px controls, 16px panels, and neutral hairline borders.
- Purple marks the primary action and code emphasis. Green, amber, and red communicate actual connection or transfer states.
- Local validation appears beside the relevant field. Inputs have accessible names, file pickers support keyboard access, and focus rings remain visible.
- Motion is limited to short feedback and one content entrance; reduced-motion preferences disable it. Transfer progress uses a transform instead of animating layout.

## References and attribution

The refinement follows [unslop](https://github.com/heydamir/unslop) by [Damir Sokolovsky](https://x.com/heydamir), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Its audit and pass sequence informed the spacing, color, icon, copy, type, layout, detail, and motion work.

[Uizze's public guidance](https://uizze.com/docs) informed the focus on the primary task, preserving behavior, and reviewing the rendered interface. Uizze's authenticated reference and material services were not connected; no private library assets were used.

## Verification

Build with `npm run build`, lint with `npm run lint`, and run the existing protocol and utility tests with `node --import tsx --test tests/*.test.mts`.
