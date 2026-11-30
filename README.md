# Sentinel: AI digital identity risk analysis

Sentinel is a web tool that helps people think through their digital identity risks.
A visitor describes their online presence or a concern. An AI model returns a structured
risk assessment, with threats, recommendations and a risk score. A separate panel shows
public data-breach history from Have I Been Pwned.

> **Status: demo.** The dashboard tabs show invented data for illustration. The AI tab
> analyses only the text a visitor types, and it does not look up or scan any person,
> account or email address. Sentinel has no user accounts and does not keep visitors' text or answers. It keeps only hashed visitor counts for rate limiting.

## Features

| Area | What it does | Where |
| --- | --- | --- |
| Dashboard | Overview, threats, reputation and footprint tabs, with demo data | `index.html`, `js/` |
| AI risk analysis | Visitor text, after consent and identifier removal, becomes a validated JSON assessment | `api/analyze.js`, `lib/analysis.js`, `js/ai-analysis.js` |
| Breach catalogue | Public Have I Been Pwned breach list, cached for one hour, with source and timestamp | `api/breaches.js`, `lib/breaches.js`, `js/breaches-panel.js` |
| Privacy controls | Consent gate, identifier removal, hashed IPs, content-free audit log | `lib/redact.js`, `lib/audit.js`, `lib/ratelimit.js` |
| Cost guard | Per-visitor and daily limits on AI calls | `lib/ratelimit.js` |

## Architecture

```
 Browser (js/, index.html)
   │  POST /api/analyze  { input, consent: true }
   │  GET  /api/breaches
   ▼
 Vercel serverless functions (api/)
   ├─ analyze.js ── consent check → rate limit → redact identifiers
   │                 → prompt with delimiters → Anthropic Messages API
   │                 → parse JSON → validate shape → audit log → response
   └─ breaches.js ── cache (1 hour) → Have I Been Pwned → normalise
 Pure logic (lib/)  validation, prompts, redaction, rate limiting, audit, breach normalisation
 Static hosting     vercel.json: security headers and Content Security Policy
```

- **Frontend** (`js/`, `index.html`, `styles/`): renders data and calls the two endpoints.
  It never calls the AI provider and never holds the AI key. It has no inline scripts or
  event handlers.
- **Backend** (`api/`): two HTTP handlers. Each one is a thin wrapper around logic in
  `lib/`, so the logic can be tested without HTTP or network access.
- **Pure logic** (`lib/`): no network or DOM calls in the validation, prompt, redaction and
  normalisation code. Network dependencies are injected, so tests use fake `fetch` functions.
- **Data** (`tests/fixtures/`): a synthetic breach fixture, so tests never depend on live data.

## API

### `POST /api/analyze`

Request:

```json
{ "input": "I use the same username on 10 sites...", "consent": true }
```

- `input`: string, 1 to the maximum length defined in `lib/analysis.js`.
- `consent`: must be exactly `true`. Any other value returns `400`.

Success (`200`): a validated assessment with `riskLevel`, `riskScore` (0–100), `summary`,
`threats` and `recommendations` (each with a severity or priority from a fixed list),
`removed` (counts of identifiers removed before sending) and `meta` (model, time, and a
note that the output is AI-generated).

Errors:

| Status | Meaning |
| --- | --- |
| 400 | Missing consent, or invalid input |
| 405 | Not a POST request |
| 429 | Visitor or daily limit reached. `Retry-After` is set for visitor limits |
| 502 | Upstream AI error, timeout, or a reply that failed validation |
| 503 | AI not configured, or the limit store is unavailable |

Every response has `Cache-Control: no-store`.

### `GET /api/breaches`

Returns the public breach catalogue: name, date, data classes, source and attribution,
and `fetchedAt`. If the upstream fails and an earlier copy exists, it returns that copy with
`stale: true`. It holds no visitor data.

## AI integration

- **Model:** Anthropic Messages API, default `claude-sonnet-4-20250514`, overridable with
  `ANTHROPIC_MODEL`.
- **Prompt:** the visitor's text is placed between delimiters, and the model is told to treat
  it as data, not instructions.
- **Output handling:** the reply must parse as JSON, pass the shape check in `lib/analysis.js`,
  and contain no truncated output (`stop_reason`). Unknown enum values fall back to safe
  defaults, and long strings are truncated.
- **Timeouts:** 25 seconds, so the page never hangs.
- **Honesty:** every result is labelled as AI-generated, not a verified assessment.

## Privacy and security

See [`PRIVACY.md`](PRIVACY.md) for what is sent, stored and kept, and
[`SECURITY.md`](SECURITY.md) for the threat model, controls, test references and how to
report a vulnerability.

Summary of the controls:

- Consent is required in the UI and enforced by the server.
- Email addresses, phone numbers and card-like numbers are removed before text is sent.
- The AI key stays on the server.
- Visitor IP addresses are stored only as keyed hashes, and counters expire.
- The audit log records outcomes and timing, never submitted text.
- A strict Content Security Policy blocks inline scripts and framing.

## Testing and quality

```bash
npm test        # 60 unit and handler tests, no network access needed
npm run lint    # ESLint; warnings are reported but do not fail the build
npm run build   # Vite production build
```

CI (`.github/workflows/ci.yml`) runs lint, tests and the build on every push to `main` and
on every pull request.

Test files:

| File | Covers |
| --- | --- |
| `analysis.test.js` | Input validation, prompt delimiters, JSON parsing, response shape |
| `analyse-endpoint.test.js` | The analysis logic against a fake AI service, including errors |
| `analyze-handler.test.js` | The HTTP handler's responses |
| `consent.test.js` | The consent rule |
| `redact.test.js` | Identifier removal, what is kept, and the text sent upstream |
| `iphash.test.js` | IP hashing and the Redis key |
| `ratelimit.test.js`, `reliability.test.js` | Limits, failure handling and honest errors |
| `audit.test.js`, `handler-privacy.test.js` | Content-free logging and cache headers |
| `security-config.test.js` | Headers, CSP strictness, no inline handlers |
| `prompt-injection.test.js` | Hostile delimiter inputs cannot end the data block |
| `breaches.test.js`, `escape.test.js` | Breach normalisation and escaping |

## Running locally

```bash
npm install
cp .env.example .env.local      # add ANTHROPIC_API_KEY to use the AI tab
npx vercel dev                  # serves the page and /api/* functions
```

Without `ANTHROPIC_API_KEY`, the AI tab reports that analysis is not turned on. Without the
Upstash variables, the rate limiter is off, which is suitable only for local development.

## Deployment

Status: the Vercel project `sentinel-intelligence-system` has a READY deployment at
`sentinel-intelligence-system-gules.vercel.app`. Previews are behind Vercel login, and no
production promotion is recorded yet. The AI tab is disabled until `ANTHROPIC_API_KEY` is set.

Deploy to Vercel. Set these environment variables for production:

- `ANTHROPIC_API_KEY`: server only
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`: enable the cost guard
- `RATE_LIMIT_SECRET`: a separate secret for hashing IP addresses (recommended)

`vercel.json` applies the security headers to every path.

## Known limits

- Identifier removal is pattern-based and can miss identifiers written in unusual ways.
- AI output can be wrong and is not a security assessment.
- Breach data is shown from the public catalogue. Sentinel does not check whether any
  particular person's details appear in a breach.
- The demo tabs show invented data.
- Google Fonts receives visitors' IP addresses.
- Prompt-injection protection is partial. Hostile delimiter strings are neutralised and tested,
  but a model can still be steered by cleverly written text. Output is validated and escaped.
- The redaction is pattern-based and can miss identifiers.
- The AI provider keeps inputs and outputs for up to 30 days under standard terms (see `PRIVACY.md`).
- No dependency scanning runs automatically yet. Run `npm audit` before each deployment.

## Not built yet

These need a database and user accounts, and would change the privacy position in
`PRIVACY.md` and `SECURITY.md`:

- saved scans and history
- user-controlled deletion of stored data
- account sign-in, with protection against account enumeration

## Development history

The commit history records each change with its reason. Recent work added consent, identifier
removal, hashed rate-limit keys, the audit log, the Content Security Policy and these documents,
in that order.

## Licence and creator

Created by Olujimmy Elijah Olufunsho Ogunbajo (MBCS). No licence has been chosen yet.
