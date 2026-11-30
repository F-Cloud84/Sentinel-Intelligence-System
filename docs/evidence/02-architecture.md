# 2. Technical architecture

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | HTML, CSS and vanilla JavaScript. No React in this repository |
| Build | Vite 8 (production build) |
| Backend | Node.js serverless functions on Vercel, ES modules (`api/`) |
| AI | Anthropic Messages API, called with `fetch`; default model `claude-sonnet-4-20250514` |
| Rate limiting | Upstash Redis over its REST API (counters only) |
| Breach data | Have I Been Pwned public breach catalogue |
| Hosting and CI | Vercel; GitHub Actions (lint, tests, build) |
| Tests | Node's built-in test runner, 77 tests |

Database: **none**. There is no database of user data. Redis holds hashed rate-limit counters with
expiry. The breach catalogue is cached in server memory for one hour.

Python appears only in `examples/discrepancy_demo.py`, a standalone script.

## Components

```
Browser (js/, index.html)
  │  GET/POST /api/assess      structured answers → rules score
  │  POST /api/explain         answers + consent → server recalculates score → AI explains
  │  POST /api/analyze         text + consent → redact → AI analysis
  │  GET  /api/breaches        public catalogue
  ▼
Serverless functions (api/)
  ├─ assess.js    scoring only, no AI, no lookup, no storage
  ├─ explain.js   recalculates score, then asks the model to explain
  ├─ analyze.js   consent → rate limit → redact → prompt → validate
  └─ breaches.js  cache → upstream → normalise
Pure logic (lib/)
  risk-rules.js · explain.js · analysis.js · redact.js · ratelimit.js · audit.js · breaches.js
Static hosting: vercel.json (Content Security Policy and security headers)
```

## Design decisions

- **Separation of scoring and explanation.** The rules engine sets the score. The model receives the
  score and findings and may only explain them. `api/explain.js` recalculates the score on the
  server, so a browser cannot submit a different one.
- **Pure logic kept out of the handlers.** Validation, prompts, redaction, scoring and normalisation
  contain no network calls, so they are tested with fake dependencies.
- **Stateless by design.** Nothing is written to a database. Consent, redaction and the audit log
  reduce what is handled in the first place.
- **Strict browser policy.** No inline scripts or event handlers, so the Content Security Policy
  blocks script injection.

## Data flows

| Flow | Personal data | Stored | Third party |
| --- | --- | --- | --- |
| Risk questions | Structured answers only | No | No |
| AI analysis | Free text, after identifier removal | No | Anthropic |
| AI explanation | Rule names and scores, not answers | No | Anthropic |
| Breach catalogue | None from the visitor | Memory, 1 hour | Have I Been Pwned |
| Rate limiting | Hashed IP | Redis, expires | Upstash |
