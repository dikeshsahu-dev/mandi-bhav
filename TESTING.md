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
- Lot-quantity validation (never silently corrected), guided example searches and decision-engine edge cases (no quote, deduction arithmetic).

## Manual checks before release
Open the deployed site on a phone, test farmer, visitor and agent roles, check Urdu RTL numbers, confirm demo and agent labels never mix silently.

## Final QA
- `npm test`: 143 tests in 18 files: unit, render, i18n parity and release-guard tests.
- `npm run lint`: ESLint with zero errors and zero warnings target.
- `npm run build`: production bundle with vendor/icon manual chunks and
  lazy feature/language chunks.
- Critical paths: saved-role render, search parsing, Sabji Index,
  Agent Desk calculation, search parsing, theme preference, validation and footer metadata.
