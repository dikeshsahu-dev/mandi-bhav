# Design System

**DigiMandi** — *Sabji ka Sensex*.

## Look
Institutional, calm and readable: white and `#F0F9FF` surfaces, Neela-Bharosa theme: primary deep navy `#0B2A4A`, secondary sky `#0EA5E9` (sky-700 `#0369A1` for small text), accent orange `#F97316` used sparingly, borders `#E4E7EC`, text `#101828`, muted text `#475467`. No gradients, no decorative emoji, no heavy shadows and no fake live indicators.

## Typography
Fraunces for headings, Inter for body text, IBM Plex Mono for numbers and Noto fonts for Indian scripts. Letter spacing is disabled for non-English scripts where it breaks shaping.

## Interaction rules
- Primary touch targets are at least 48px.
- Money values are final immediately; no count-up that shows wrong amounts.
- Source and freshness sit beside every price.
- Urdu uses RTL layout with LTR-isolated numbers, ranges, dates and phone numbers.
- Text size, high contrast, skip link, focus rings, ARIA labels and reduced motion are supported.


## Gazette theme (Round 6)

Institutional market terminal: newspaper masthead with IST date line, edition line, Fraunces nameplate, D shop-awning logo mark, double rule, underline section tabs. Orange `#F97316` appears sparingly: logo awning edge, voice mic button, highest-bhav marker. Compare heatmap uses sky-blue intensity. Price up/down keep green/red for change values only. Sharp 2-4px radius, 1px borders, tables over cards, range bars on price rows, heatmap cells in Compare, print stylesheet for a one-page rate sheet.

## Logo
DigiMandi mark (Option 3): the letter D formed by a mandi shop — a
striped sky-and-cream awning with an orange `#F97316` edge over
the D, and a vegetable crate (tomato + leafy greens) inside the D
counter, on a cream field. Flat vector, no gradients, pure SVG geometry
(no font dependency), legible at 16px and 128px.
Lockups: horizontal (masthead, footer, help, print), stacked (entry
hero), mark-only (favicon, app icon, loading). Awning drops in and the crate rises once on the
entry screen; masthead hover replays gently; reduced-motion disables
both. Files: `src/components/LogoMark.jsx`,
`src/components/BrandLockup.jsx`, `public/logo.svg`,
`public/favicon.svg`, `public/icon-192.png`, `public/icon-512.png`,
`public/apple-touch-icon.png`.
