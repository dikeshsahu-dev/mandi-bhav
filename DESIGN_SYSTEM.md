# Design System

**DigiMandi** — *Sabji ka Sensex*.

## Look
iGOD government-portal theme: white background and header with a pale blue `#EAF6FD` wash, primary blue `#147CBD`, dark blue `#0B5F94`, border blue `#5B9CC4`, hairlines `#DDDDDD`, text `#1A1A1A`, muted text `#595959`, tint `#D6EEFA`, and dark slate footer `#263645` with white links. Orange `#F7941E` is used sparingly for the logo awning edge, voice mic, ticker label and highest-bhav marker. Pill-shaped navigation, tabs, search fields and buttons; flat hairline dividers, minimal shadows and generous white space. Pale blue panels/sidebars, blue compare heatmap, blue/teal charts, and a teal `#25A6B2` to blue `#2783C5` gradient accent band on the entry hero. Price up/down keep green/red for change values only. No fake live indicators.

## Typography
Fraunces for headings, Inter for body text, IBM Plex Mono for numbers and Noto fonts for Indian scripts. Letter spacing is disabled for non-English scripts where it breaks shaping.

## Interaction rules
- Primary touch targets are at least 48px.
- Money values are final immediately; no count-up that shows wrong amounts.
- Source and freshness sit beside every price.
- Urdu uses RTL layout with LTR-isolated numbers, ranges, dates and phone numbers.
- Text size, high contrast, skip link, focus rings, ARIA labels and reduced motion are supported.


## Portal layout
White masthead with blue DigiMandi title, thin blue rule, uppercase Latin navigation labels, pill tabs, pale blue utility row and market-index panel, blue price ticker with white text, and dark slate footer. Tables use pale blue header rows; range bars and heatmap cells use blue intensity. Print stylesheet remains a one-page rate sheet.

## Logo
DigiMandi mark (Option 3): the letter D formed by a mandi shop — a
striped blue-and-white awning with an orange edge over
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
