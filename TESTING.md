# Testing

**DigiMandi** — *Sabji ka Sensex*.

## Commands
```bash
npm test
npm run lint
npm run build
```

## Coverage areas
- Deterministic net-realization engine and confidence.
- Analysis rankings and seasonal calculations.
- Mandi/vegetable search parsing in Hindi, roman Hindi and English.
- Role division, price trust, units and availability sanitizers.
- Favourites, price alerts, decision history, sharing, CSV and submission freshness.
- Government record normalization, target-market filtering, URL filters and mocked no-key, invalid-key, network, empty and success states.

## Manual checks before release
Open the deployed site on a phone, test farmer, visitor and agent roles, check Urdu RTL numbers, test with and without a data.gov.in key, and confirm demo, agent and government labels never mix silently.

## Final QA
- `npm test`: unit, render, i18n parity and release-guard tests.
- `npm run lint`: ESLint with zero errors and zero warnings target.
- `npm run build`: production bundle with vendor/icon manual chunks and
  lazy feature/language chunks.
- Critical paths: saved-role render, search parsing, Sabji Index,
  Agent Desk calculation, search parsing, theme preference, validation and footer metadata.
