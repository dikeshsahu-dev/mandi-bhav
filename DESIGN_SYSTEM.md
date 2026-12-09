# Design System

**DigiMandi** — *Sabji ka Sensex*.

## Look
Bold and readable: white and `#FFFBEB` surfaces, Peela-Kaala theme: primary yellow `#FACC15`, ink/black `#111827`, warm grey borders `#E5E0D5`, muted text `#57534E`. Black masthead/header bars with yellow accents, yellow primary buttons with black text, black tab bar with yellow active underline/text, black ticker with yellow text, yellow market strip, black footer with yellow headings and white text. Yellow is never small text on white. No gradients, no decorative emoji, no heavy shadows and no fake live indicators.

## Typography
Fraunces for headings, Inter for body text, IBM Plex Mono for numbers and Noto fonts for Indian scripts. Letter spacing is disabled for non-English scripts where it breaks shaping.

## Interaction rules
- Primary touch targets are at least 48px.
- Money values are final immediately; no count-up that shows wrong amounts.
- Source and freshness sit beside every price.
- Urdu uses RTL layout with LTR-isolated numbers, ranges, dates and phone numbers.
- Text size, high contrast, skip link, focus rings, ARIA labels and reduced motion are supported.


## Gazette theme (Round 6)

Institutional market terminal: newspaper masthead with IST date line, edition line, Fraunces nameplate, D shop-awning logo mark, double rule, underline section tabs. Yellow `#FACC15` carries primary actions, the voice mic button and the highest-bhav marker. Compare heatmap uses yellow intensity. Analysis charts use black/yellow series (dark yellow `#CA8A04` for the second line so it stays visible on white). Price up/down keep green/red for change values only. Sharp 2-4px radius, 1px borders, tables over cards, range bars on price rows, heatmap cells in Compare, print stylesheet for a one-page rate sheet.

## Logo
DigiMandi mark (Option 3): the letter D formed by a mandi shop — a
striped yellow-and-white awning with a black edge over
the D, and a vegetable crate (tomato + leafy greens) inside the D
counter, on a white field. Flat vector, no gradients, pure SVG geometry
(no font dependency), legible at 16px and 128px.
Lockups: horizontal (masthead, footer, help, print), stacked (entry
hero), mark-only (favicon, app icon, loading). Awning drops in and the crate rises once on the
entry screen; masthead hover replays gently; reduced-motion disables
both. Files: `src/components/LogoMark.jsx`,
`src/components/BrandLockup.jsx`, `public/logo.svg`,
`public/favicon.svg`, `public/icon-192.png`, `public/icon-512.png`,
`public/apple-touch-icon.png`.
