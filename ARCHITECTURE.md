# Architecture

**DigiMandi** — *Sabji ka Sensex*.

## Today
React 19, Vite, Tailwind CSS and JavaScript/JSX. No backend. State is stored in localStorage. Heavy screens and non-default languages are lazy-loaded. A service worker and web app manifest provide basic PWA behaviour.

Main areas:
- `src/components`: board, comparison, Agent Desk, directory, analysis, posting and help.
- `src/utils`: deterministic decision engine, price trust, units, availability and product tools.
- `src/i18n/lang`: 14 language dictionaries with identical key sets.

## Production target
React frontend, Node.js or FastAPI backend, PostgreSQL, object storage, background jobs and server-side role authorization. Price ingestion, notifications, audit logs, rate limiting, backups and monitoring belong on the server.

## Data flow
Demo and agent prices are local today. Official data.gov.in integration is planned for production and is not presented as live in this prototype.
