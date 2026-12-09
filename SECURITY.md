# Security and Privacy

**DigiMandi** — *Sabji ka Sensex*.

## Prototype
- No backend, no account password and no committed API key.
- The user's data.gov.in key stays in localStorage and goes only to api.data.gov.in.
- Demo ID verification stores only a masked ID label, never a raw government ID.
- Visitor role cannot see agent phone numbers, analysis, voice agent or Agent Desk.
- Unverified agents cannot publish prices or expose contact numbers.

## Production requirements
- Server-side authentication and role authorization; never trust browser role state.
- Authorised identity-verification provider; do not build custom Aadhaar verification.
- Encryption in transit and at rest, secret management, rate limiting, audit logs and backups.
- Consent, correction, deletion, grievance and retention flows.
- Check DPDP Act 2023 and DPDP Rules 2025 applicability before launch.
- Validate all price inputs server-side and keep moderation history for suspicious prices.
