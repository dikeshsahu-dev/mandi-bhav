# Database Plan

**DigiMandi** — *Sabji ka Sensex*.

The prototype uses localStorage. Production should use PostgreSQL with these tables:

| Table | Purpose |
|---|---|
| users | Farmer, agent and admin accounts |
| agent_profiles | Mandi, licence status, languages, specialization, verification provider reference |
| mandis | Market, district, state, location and operating hours |
| commodities | Vegetable names, varieties and units |
| price_quotes | Min, modal, max, source type, source reference, arrival date, submitted and updated times |
| price_reports | Suspicious-price reports and moderation outcome |
| favourites | User vegetable and mandi favourites |
| price_alerts | Target, direction, delivery channel and consent |
| decision_history | Inputs, ranked mandis, deductions, winner and explanation |
| availability_requests | Farmer crop, quantity, place and agent notification state |
| audit_logs | Actor, action, entity, before/after summary and timestamp |
| api_ingestion_runs | Source, request window, record count, errors and checksum |

Government ID numbers must not be stored. Store only provider verification status and a masked reference where legally required.
