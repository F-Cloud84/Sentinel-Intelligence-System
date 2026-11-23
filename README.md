# Sentinel: AI Digital Identity Intelligence (demo)

A dashboard that shows how an identity-risk tool could present findings, plus two
server functions: an AI risk analysis endpoint and a public breach-catalogue endpoint.

> **Demo data.** The people, accounts, threats, scores and timestamps shown on the
> dashboard are invented for illustration. The dashboard does not scan anyone.

## What it does

| Part | Status |
| --- | --- |
| Dashboard tabs (overview, threats, reputation, footprint) | Show demo data only |
| AI Analysis tab | Calls `/api/analyze`, which calls the AI service with a server-side key |
| `/api/analyze` | Validates input, asks the model for JSON, checks the reply, returns cleaned output |
| `/api/breaches` | Fetches the public Have I Been Pwned breach catalogue, cached for an hour, with source, attribution and timestamps |
| Unit tests | `npm test`, 21 tests, no network needed |

### Not connected

- `js/export.js`, `js/notifications.js`, `js/storage.js`, `js/search-filter.js` and `js/theme.js` are
  not loaded by `index.html`. Their elements or buttons are missing, so they would fail or do nothing.
  Connect them or delete them before relying on them.
- The dashboard does not yet display `/api/breaches` results. The endpoint exists and is tested.

## Running locally

```bash
npm install
cp .env.example .env.local      # then put a real key in .env.local
npx vercel dev                  # serves the page and /api/* functions
npm test                        # runs the test suite
```

Without `ANTHROPIC_API_KEY`, the AI tab reports that the analysis is unavailable.

## Architecture

- **Browser** (`js/`): renders data and calls `/api/analyze`. It never calls the AI service directly.
- **Server** (`api/`): two Vercel-style functions. The AI key is read from the environment only.
- **Pure logic** (`lib/`): input validation, prompt building, response validation, and breach normalisation.
  These are kept free of network calls so they can be tested.

### Security notes

- AI output and API data are escaped with `escapeHtml` before insertion into the page.
- The model reply must match a fixed shape. Unknown values are replaced with safe defaults and long strings are truncated.
- User text is placed inside delimiters and the model is told to treat it as data.
- The AI result is labelled as AI-generated, not a verified assessment.

## Data sources

- **Have I Been Pwned** breach catalogue: `https://haveibeenpwned.com/api/v3/breaches`.
  It lists breaches in general. It does not check any individual's email address.
  Each response includes the source, attribution and the time it was fetched.

## Tests

`npm test` runs `node --test` over `tests/*.test.js`. The tests cover:

- input validation and prompt delimiters
- parsing of fenced and plain JSON, and rejection of non-JSON
- clamping and enum fallback in response validation
- the endpoint's behaviour when the key is missing or upstream fails, and that the key never appears in the request body
- breach normalisation against `tests/fixtures/breaches-synthetic.json`, which is a **synthetic** fixture, not captured live data
- cache expiry and upstream failure handling
- HTML escaping of hostile input

## Known limits

- Tests use a synthetic fixture. Live API responses should be recorded and checked before the data is shown as real.
- No linter run is included in this branch.
- No public deployment has been made from this branch.
