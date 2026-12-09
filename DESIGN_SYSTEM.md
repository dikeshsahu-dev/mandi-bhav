# Design System

**DigiMandi** — *Sabji ka Sensex*.

## Look
Institutional, calm and readable: white and `#F7F8F7` surfaces, deep green `#0B3D2E`, marigold `#E8590C` used sparingly, borders `#E4E7EC`, text `#101828`, muted text `#475467`. No gradients, no decorative emoji, no heavy shadows and no fake live indicators.

## Typography
Fraunces for headings, Inter for body text, IBM Plex Mono for numbers and Noto fonts for Indian scripts. Letter spacing is disabled for non-English scripts where it breaks shaping.

## Interaction rules
- Primary touch targets are at least 48px.
- Money values are final immediately; no count-up that shows wrong amounts.
- Source and freshness sit beside every price.
- Urdu uses RTL layout with LTR-isolated numbers, ranges, dates and phone numbers.
- Text size, high contrast, skip link, focus rings, ARIA labels and reduced motion are supported.


## Gazette theme (Round 6)

Institutional market terminal: newspaper masthead with IST date line, edition line, Fraunces nameplate, Devanagari म chart-bars logo mark, double rule, underline section tabs. Marigold `#E8590C` appears in only three places: logo mark, voice mic button, highest-bhav marker. Sharp 2-4px radius, 1px borders, tables over cards, range bars on price rows, heatmap cells in Compare, print stylesheet for a one-page rate sheet.

## Logo
DigiMandi mark: the Devanagari "म" headline over three rising price
bars, with a leaf sprout on the tallest bar. Deep green `#0B3D2E`
field, cream bars, marigold `#E8590C` only on the tallest bar and
sprout. Pure SVG geometry (no font dependency), legible at 16px.
Lockups: horizontal (masthead, footer, help, print), stacked (entry
hero), mark-only (favicon, app icon, loading). Bars rise once on the
entry screen; masthead hover replays gently; reduced-motion disables
both. Files: `src/components/LogoMark.jsx`,
`src/components/BrandLockup.jsx`, `public/logo.svg`,
`public/favicon.svg`, `public/icon-192.png`, `public/icon-512.png`,
`public/apple-touch-icon.png`.
