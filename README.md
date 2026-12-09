# Sabji ka Sensex — Mandi Bhav and Mandi Agent

A two-sided mandi price terminal for farmers and vegetable mandi agents in
Bhilai, Raipur and Durg, Chhattisgarh. Built for **PromptWars x Rungta
University** (GDG On Campus Rungta, Google for Developers, Hack2skill).

**Author:** Dikesh Sahu

## The problem

A farmer bringing vegetables to the mandi often does not know today's
wholesale rate, or which nearby mandi will actually pay the most after
transport, hamali and mandi shulk. Rates travel by word of mouth, agents
are hard to reach, and most price apps assume the user can read English.
Meanwhile the agents who know the rates have no simple, trusted way to
publish them.

Sabji ka Sensex treats vegetable prices like a stock index: a live ticker,
a price board with 7-day trends, a decision agent that ranks mandis by net
realization per quintal, and a voice agent a farmer can simply talk to.

## Features

- **Role entry with strict division.** The app first asks
  "Aap yahan kya karne aaye hain?" A farmer sees only Agent Desk, Aaj ke
  Bhav, Compare and the Agent Directory. A mandi agent sees only Bhav Daalo
  (post today's approximate price) and Verify ID. The role is remembered,
  and can be changed anytime from the header.
- **Voice agent for farmers who cannot read.** One large mic button starts
  a hands-free conversation in the selected language: "Tamatar ka bhav kya
  hai?", "Mere paas 50 quintal pyaaz hai, kahan bechun?", "Bhilai ke agent
  ka number do." Replies are spoken aloud, the matching screen opens, and
  the agent keeps listening until stopped. Typed questions work too, and
  are answered by voice.
- **Agent Desk decision engine.** For a chosen vegetable, lot size and
  dispatch origin, it deducts route freight, ₹25 per quintal hamali and
  1.5% mandi shulk from each mandi's modal price and recommends the mandi
  with the highest net realization, with a step-by-step agent log and a
  financial comparison table.
- **Agent Directory.** Registered vegetable agents by village, town and
  city (Gaon / Kasba / Shahar) around Bhilai, Raipur, Durg, Rajnandgaon,
  Kawardha and Bemetara, with verified badges, languages, specialization,
  and one-tap Call / WhatsApp. Phone numbers appear only in the directory,
  in voice answers, and for the recommended mandi in the decision report.
- **14 languages.** Hindi, English, Chhattisgarhi, Marathi, Odia, Bengali,
  Punjabi, Gujarati, Telugu, Tamil, Kannada, Malayalam, Assamese and Urdu
  (with right-to-left layout), inspired by india.gov.in. The voice agent
  listens and speaks in the selected language.
- **Accessibility tools.** Text size controls (A- / A / A+), high contrast
  mode, skip-to-main-content link, ARIA labels, visible focus states,
  semantic landmarks and 48px touch targets, inspired by india.gov.in.
- **Price board and ticker.** Ten vegetables across three mandis, modal
  price and range per quintal, 7-day sparklines, search and mandi filters,
  and a scrolling live bhav ticker.
- **Agent posting and verification.** Agents publish today's range per
  quintal, which updates the ticker, board and decision engine instantly.
  A simulated 3-step government ID verification (Aadhaar or APMC Mandi
  License) issues a verified badge; only a masked ID is stored.
- **Offline ready.** Quotes, role, language and accessibility settings
  persist in localStorage, and a service worker precaches the app.

## Tech stack

- React 19 + Vite 7
- Tailwind CSS 3.4
- Web Speech API (SpeechRecognition + SpeechSynthesis) for the voice agent
- Vitest for unit tests, ESLint for linting
- No backend: all state lives in the browser (localStorage)

## Run it

```bash
npm install
npm run dev      # local development server
npm run build    # production build into dist/
npm run lint     # ESLint over src/
npm test         # Vitest unit tests (decision engine + voice intents)
```

The voice agent works best in Chrome, where SpeechRecognition is
available, and needs microphone permission. In other browsers, type the
question instead; the reply is still spoken.

## Demo data disclaimer

All prices, agents and phone numbers in this build are **sample demo
data**, clearly labelled DEMO in the app. They are not real mandi rates
and the numbers (90000 000xx series) are not real people. In a production
version, verified agents would publish real rates and register their own
numbers, shown only with their consent.

---

PromptWars x Rungta University · Dikesh Sahu
