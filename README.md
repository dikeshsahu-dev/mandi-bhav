# DigiMandi

**Sabji ka Sensex** — Mandi Bhav and Mandi Agent

A two-sided mandi price terminal for farmers and vegetable mandi agents
across Chhattisgarh: 17 seeded mandis in every region, a directory of 92
registered mandis, and 187 APMC mandis statewide. Built for **PromptWars x Rungta
University** (GDG On Campus Rungta, Google for Developers, Hack2skill).

**Author:** Dikesh Sahu

**Deployed demo:** https://mandi-bhav-drab.vercel.app

## PromptWars theme: Challenge 3, Human-AI Interaction

DigiMandi is built around one human decision, not around a dashboard.
The author's elder brother is a vegetable commission agent; every
morning farmers ask him where to sell today. The highest mandi price is
often not the highest money in hand once freight, hamali, mandi shulk,
commission and spoilage are deducted. DigiMandi turns that daily human
conversation into a guided, explainable interaction.

| Human need | Interaction in DigiMandi | How it serves Challenge 3 |
|---|---|---|
| "Where should I sell today?" | Agent Desk asks vegetable, quantity and dispatch place, then ranks every mandi by estimated net realization | Guided question-and-answer decision flow, not raw data dumping |
| "Why this mandi, not that one?" | Plain-language why / why-not reason, full cost breakdown, confidence score and what-if price slider | The system explains its recommendation and lets the human challenge it |
| "I do not read English" | Search accepts a mandi or vegetable in any of 14 languages or scripts; every answer, name and number label returns in the selected language | Language of the human wins over language of the system |
| "I am in a hurry" | One search bar, example chips, recent searches, role entry for farmer / agent / visitor | Fewest steps to the answer, each role sees only its own tools |
| "Can I trust this rate?" | Source, agent, update time, stale warning and abnormal-price guard on every price | Trust is shown as evidence the human can inspect |
| "My eyes / phone are weak" | Dark mode, A- / A / A+ text size, 48px targets, keyboard search, Urdu RTL | Interaction adapts to the human, not the reverse |

**Deterministic and explainable by design.** Every rupee figure is
computed by plain arithmetic in `src/utils/agentEngine.js`: gross value
minus freight, hamali, mandi shulk, commission and spoilage risk. No
price is invented by a model, no recommendation is a black box, and the
same inputs always produce the same answer, which the farmer can verify
line by line before loading a single crate.

**Built with Google Antigravity and Google AI Studio** during
PromptWars x Rungta University.

## Core objective

Help a vegetable farmer answer one question before leaving home: **where
should I sell today so that the most money actually reaches my hand?**
The app shows today's mandi rates with their source and time, deducts
freight, hamali, mandi shulk, commission and spoilage risk, and recommends
the mandi with the highest net realization — in the farmer's own language,
with direct search in the farmer's own language.

## The problem

A farmer bringing vegetables to the mandi often does not know today's
wholesale rate, or which nearby mandi will actually pay the most after
transport, hamali and mandi shulk. Rates travel by word of mouth, agents
are hard to reach, and most price apps assume the user can read English.
Meanwhile the agents who know the rates have no simple, trusted way to
publish them.

DigiMandi treats vegetable prices like a stock index: a Sabji Index
with gainers and losers, a price ticker, a price board with 7-day trends,
a decision agent that ranks mandis by net realization per quintal, and a
prominent search bar for a mandi, a vegetable, or both together.

## Data story: agent-first

Prices in DigiMandi are entered by verified mandi agents themselves.
Official data.gov.in integration is a roadmap item, never a silent
substitute for agent-entered prices. The demo seed follows registered market and commodity naming
(min/modal/max per quintal) across 17 Chhattisgarh mandis; Gandai demo
values use publicly reported example modal prices from public reports
dated 5 Dec 2026, still labelled DEMO, never live official data.

**Contact:** support@digimandi.in (domain inbox to be activated).

## Trust model

A verified agent is **not** the same as a verified price. Identity
verification tells you who posted a rate; it cannot guarantee the rate is
right. So every number in this app carries its evidence:

- **Source on every price.** Each price card and compare row shows the
  posting agent's name, a verified badge when the agent is ID-verified,
  and the exact update time (HH:MM, DD/MM/YYYY).
- **Stale-data warning.** A quote older than 6 hours is flagged
  "purana bhav" (old price); older than 24 hours gets a stronger stale
  warning, so a farmer never mistakes yesterday's rate for today's.
- **Abnormal-price guard.** If an agent enters a modal price more than
  60% away from the current rate for that vegetable and mandi — for
  example ₹50,000 instead of ₹5,000 — publishing is blocked with a clear
  warning showing the current bhav.
- **Input validation.** Prices must be positive, within ₹1–₹50,000 per
  quintal, with min ≤ modal ≤ max, and the date cannot be in the future.
  Stored data is sanitized on load, so malformed localStorage can never
  break a screen or inject a fake quote.
- **Source is labelled.** Demo and agent-submitted prices are labelled
  separately and never mixed silently.

## Features

- **Role entry with strict division.** The app first asks
  "Aap yahan kya karne aaye hain?" A farmer lands on Aaj ke Bhav and sees
  Compare, Analysis, the Agent Directory, and a small Agent Desk corner tab for
  transparency — whoever wants to see how the agent works can open it. A
  mandi agent sees only Bhav Daalo (post today's approximate price) and
  Verify ID. A visitor who only wants prices sees Aaj ke Bhav and Compare
  only: no directory, no phone numbers and no Agent Desk.
  The role is remembered and can be changed anytime from the header.
- **Sabji Index strip.** An index value derived from the average modal
  price change, a 7-day spark chart, the top two gainers and losers, and
  a market open/closed pill with an IST clock (demo timing
  06:00–14:00 IST).
- **Direct mandi and vegetable search.** One prominent search bar accepts
  a mandi, a vegetable, or both together, such as "Raipur Tamatar", in any
  supported language or script. Results and vegetable names are always
  shown in the selected app language.
- **Agent Desk decision engine.** For a chosen vegetable, lot size and
  dispatch origin, it deducts route freight, ₹25 per quintal hamali, 1.5%
  mandi shulk, 2% commission and spoilage risk from each mandi's modal
  price and recommends the mandi with the highest net realization. The
  decision report shows a confidence score (margin over the runner-up,
  data freshness, verified source), a plain-language reason why the
  mandi wins, and a full per-mandi cost breakdown: gross, freight,
  hamali, shulk, commission, spoilage, net.
- **What-if analysis.** Pick a mandi and move its price from −500 to
  +500 ₹/quintal; the winner is recomputed immediately and the app states
  whether the recommendation changes. Deterministic arithmetic only.
- **Spoilage risk.** Per-vegetable perishability (palak and mirchi high,
  aaloo and pyaaz low) multiplied by haul distance gives a kam / madhyam /
  zyada risk label, factored transparently into the net amount.
- **Analysis tab for farmers.** Proper charts for every mandi and every
  vegetable (including user-added ones), in every language: 7-day and
  12-month season price trend lines with a min–max band for a single
  mandi, a mandi bar chart with the highest bhav highlighted seller-side,
  a seasonal price-index chart with peak, trough and current month
  marked, summary stats (highest mandi, average modal, 7-day change,
  volatility), sow/sell month guidance for Chhattisgarh seasons, and a
  deterministic "which vegetable to grow" ranking scored from price
  level, momentum, seasonal fit, stability and spoilage risk. All
  seasonal data is sample data; estimates are shown with uncertainty and
  profit is never guaranteed. Charts are lightweight custom SVG with
  ARIA labels and a data-table alternative.
- **Agent Directory.** Registered vegetable agents by village, town and
  city (Gaon / Kasba / Shahar) across Chhattisgarh,
  Kawardha and Bemetara, with verified badges, languages, specialization,
  and one-tap Call / WhatsApp. Phone numbers appear only in the
  directory and for the recommended mandi in the decision report. Unverified agents show no number and cannot publish
  prices.
- **14 languages.** Hindi, English, Chhattisgarhi, Marathi, Odia, Bengali,
  Punjabi, Gujarati, Telugu, Tamil, Kannada, Malayalam, Assamese and Urdu
  (with right-to-left layout; numbers and phone numbers stay LTR),
  inspired by india.gov.in. Search accepts names in any supported
  language or script and displays results in the selected language.
- **Accessibility tools.** Text size controls (A- / A / A+), dark mode, skip-to-main-content link, ARIA labels and live regions, visible
  focus states, labelled form inputs, semantic landmarks and 48px touch
  targets, inspired by india.gov.in. Muted text meets WCAG AA contrast.
- **Price board and ticker.** Vegetables across 17 seeded mandis, modal
  price and range per quintal, 7-day sparklines, search and mandi
  filters, and a scrolling bhav ticker that pauses on hover.
- **Agent posting and verification.** Verified agents publish today's
  min / modal / max range per quintal, which updates the ticker, board
  and decision engine instantly. A simulated 3-step government ID
  verification (Aadhaar or APMC Mandi License) issues a verified badge;
  only a masked ID is stored, never the raw number.
- **Add your own mandi or vegetable.** Agents can add a mandi (name +
  place) or a vegetable (Hindi + English name, code auto-generated) from
  Bhav Daalo; both are saved on the device, marked as user-added, and
  appear in the board, compare and directory selectors. Duplicates are
  rejected.
- **Price entry in trading units.** Agents can post prices per quintal,
  per kg, per dozen (with an editable kg-per-dozen assumption shown in
  the form), per panni of 15 kg or 12 kg, or a custom unit. An immediate
  preview shows the converted ₹ per quintal, storage stays per quintal,
  the abnormal-price guard runs after conversion, and the price card
  notes the original unit (for example "₹45 per kg se dala gaya").
- **Farmer availability requests.** A farmer whose vegetable has no rate
  yet can send "Mere paas sabzi hai" with vegetable, quantity and unit,
  village and optional name. The agent sees a notification bell with an
  unread badge, a banner on landing, and a panel listing requests newest
  first, each with a one-tap jump to Bhav Daalo prefilled with that
  vegetable. In this demo the notification travels through localStorage
  on the same device (labelled honestly in the UI); in production it
  would go real-time through the server. Visitors get neither the form
  nor notifications.
- **Offline ready and fast.** Quotes, role, language and accessibility
  settings persist in localStorage. A service worker caches the app shell
  (network-first navigation, cache-first hashed assets, versioned cache),
  and heavy screens (Agent Desk, verification, directory)
  are lazy-loaded, and each of the 14 language dictionaries is its own
  chunk loaded on demand (only Hindi + English ship upfront), so the
  first screen stays lean on slow networks.

- **Farmer tools.** Star favourites, a Pasandida filter, WhatsApp price and
  decision sharing, CSV download, device-only price alerts, preferred
  village, suspicious-price reporting and a plain-language help centre with
  official e-NAM, data.gov.in and IMD links.
- **Agent Desk transparency.** Every non-recommended mandi gets a one-line
  why-not explanation. The last five decisions are saved on the device and
  can be cleared.
- **Agent submissions.** Agents see their posted prices with fresh, stale or
  expired status, a warning after six hours, and correct/repost prefill.
- **Transport distance, honestly.** Agent Desk freight uses real road
  distance from the farmer's saved village: Google Maps Distance Matrix
  when the user pastes their own key (billing required, key stays on the
  device), otherwise free OpenStreetMap geocoding plus OSRM routing,
  otherwise the labelled estimate. Every distance carries its source, and
  each mandi links to key-free Google Maps directions.

## Product documents

- [PRD.md](PRD.md): users, five pillars and trust rules.
- [FEATURES.md](FEATURES.md): P0, P1 and P2 inventory.
- [ARCHITECTURE.md](ARCHITECTURE.md): current and production architecture.
- [DATABASE.md](DATABASE.md): production schema plan.
- [API.md](API.md): planned official-data integration notes.
- [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md): visual and interaction rules.
- [SECURITY.md](SECURITY.md): privacy, verification and DPDP notes.
- [TESTING.md](TESTING.md): commands and coverage.
- [ROADMAP.md](ROADMAP.md): pilot to scale phases.
- [AI_RULES.md](AI_RULES.md): deterministic calculation and no fabricated prices.

## Architecture: today vs production

**Today (hackathon prototype)**

- React 19 + Vite 7 + Tailwind CSS 3.4, single-page app
- No backend: seed demo data + localStorage persistence, sanitized on read
- Deterministic decision engine in plain JavaScript (freight, hamali,
  shulk, commission, spoilage, confidence, what-if)
- Vitest unit tests (decision engine, search parsing, price validation,
  stale thresholds, storage sanitization, directory filtering, spoilage,
  what-if winner flip, role tab sets, Sabji Index) and ESLint

**Production (next)**

- Node.js or FastAPI backend with PostgreSQL (or Supabase) for quotes,
  agents and audit history — every price change kept, never overwritten
  silently
- Real authentication and agent verification (government ID + mandi
  licence check), consent-based phone number display
- Maps/distance API for real freight estimates and a weather API for
  spoilage and harvest-timing advice
- Push/SMS/WhatsApp alerts when a watched vegetable moves sharply
- AI only explains: the recommendation, confidence and cost breakdown are
  always computed deterministically from posted prices. **AI explains the
  decision; it never invents a price.**

## Roadmap

1. **Trust.** Source, timestamp and stale indicator on every price;
   abnormal-price guard; verified-agent gating. (Done in this build.)
2. **Decision engine.** Net-realization ranking with confidence,
   explainable cost breakdown, spoilage risk and what-if analysis.
   (Done in this build.)
3. **Real integration.** Backend, database, real agent onboarding,
   maps/distance and weather data, verified rate publishing from mandis.
4. **AI and regional access.** More dialects, price alerts, and AI
   explanations of the deterministic decision in simple local language.
5. **Pilot with real farmers.** Field pilot with farmers and agents across
   Chhattisgarh; measure whether farmers actually earn more
   per quintal, then expand mandi by mandi.

## Business model

**Farmers never pay for essential prices.** Knowing today's rate and
where to sell is the core promise and stays free. Revenue, if any, comes
from the other side of the market later: agent tools (rate publishing,
buyer reach), mandi-level analytics for institutions, and logistics
partners — never from charging a farmer to see a price.

## Golden rule

> Har bhav ka source, samay aur hisaab saaf dikhega; AI samjhayega,
> bhav invent nahi karega.
>
> Every price will clearly show its source, its time and its full
> calculation; AI will explain, it will never invent a price.

## Run it

```bash
npm install
npm run dev      # local development server
npm run build    # production build into dist/
npm run lint     # ESLint over src/
npm test         # Vitest unit tests
```

## Demo data disclaimer

All prices, agents and phone numbers in this build are **sample demo
data**, clearly labelled DEMO in the app. They are not real mandi rates
and the numbers (90000 000xx series) are not real people. In a production
version, verified agents would publish real rates and register their own
numbers, shown only with their consent.

---

PromptWars x Rungta University · Dikesh Sahu

## PromptWars theme alignment: Human-AI Interaction

DigiMandi is submitted under **Challenge 3: Human-AI Interaction**. It goes
beyond buttons and forms in four concrete ways:

1. **Multilingual direct search.** A farmer can type a mandi, a vegetable,
   or both together in any supported language or script, and results are
   always shown in the selected app language.
2. **Accessibility-first access.** Fourteen languages, text-size controls,
   a dark-mode toggle, keyboard-operable comboboxes, visible focus,
   skip link, ARIA labels, 48px touch targets and reduced-motion support.
3. **Explainable decision support.** Agent Desk shows the full cost
   breakdown, confidence, why this mandi wins and why another does not.
   Deterministic code calculates; AI-style explanation never invents a price.
4. **Guided role flows.** Farmer, visitor and agent each see only the
   screens and actions meant for them, with plain-language help throughout.

Built with **Google Antigravity** as the main development tool and
**Google AI Studio** for audit and refinement support during PromptWars.

## Final build highlights

- 17 seeded Chhattisgarh mandis, 92-mandi registered directory,
  district-wise typed combobox selection and missing-mandi requests.
- Sabji Index with points, selected-mandi overall growth, top gainer,
  top loser, gainers/losers breadth and live IST clock.
- Prominent mandi/vegetable search with grouped suggestions and recent
  searches.
- iGOD-inspired government-portal theme: white, government blue, pale-blue
  panels, pill controls and a dark slate organised footer.
- Footer Privacy Policy, Terms of Use, Accessibility Statement, Disclaimer,
  Sitemap, Feedback and Contact Us through Gmail compose.
- Fluid full-space layout from phone to desktop, lazy-loaded language and
  feature chunks, offline service worker and error boundary.
- Security headers, CSP report-only policy, input validation, sanitized
  local storage, no committed secrets and user-owned API keys only.
- 150+ automated tests covering search, index calculation, Agent Desk,
  search parsing, theme preference, validation, i18n parity, saved-role rendering and release
  guards. Run `npm test`, `npm run lint` and `npm run build` to verify.
