# Security policy

## Reporting a vulnerability

Please report suspected vulnerabilities privately by email to
**funshodee@gmail.com**, with the subject line `Sentinel security`. Do not open a
public issue for a vulnerability. Expect an acknowledgement within a few days.

## Scope

In scope: the code in this repository (`api/`, `lib/`, `js/`, `index.html`, `vercel.json`),
and the deployed demo.

Out of scope: the AI provider, Have I Been Pwned, Vercel, Upstash and Google Fonts. Report
issues in those to the provider.

## What the system protects, and how

| Risk | Control | Where it is tested |
| --- | --- | --- |
| Text sent to an AI service without the user agreeing | Consent checkbox in the UI, and the server refuses requests without `consent: true` | `tests/consent.test.js` |
| Identifiers (emails, phone numbers, card-like numbers) sent to the AI service | Pattern removal before the prompt is built, with a count shown to the user | `tests/redact.test.js` |
| The AI API key exposed to visitors | Key read from the server environment only and never returned to the browser | `tests/analyse-endpoint.test.js` |
| Cost abuse of the AI endpoint | Per-visitor and daily limits, checked before any model call. If the limit store fails, requests are refused | `tests/ratelimit.test.js`, `tests/reliability.test.js` |
| Visitor IP addresses retained | Limit counters use a keyed hash of the IP (HMAC-SHA256) and expire after their window | `tests/iphash.test.js` |
| Submitted text appearing in logs or caches | Audit log writes only outcome, status, timing and removal count. Responses send `Cache-Control: no-store` | `tests/audit.test.js`, `tests/handler-privacy.test.js` |
| Cross-site scripting from AI or data output | All output escaped before insertion. Model replies validated against a fixed shape | `tests/escape.test.js`, `tests/analysis.test.js` |
| Prompt injection through user text | User text placed inside delimiters; the model is told to treat it as data; reply validated | `tests/analysis.test.js` |
| Script injection in the page | Strict Content Security Policy: no inline or eval scripts, and no inline event handlers | `tests/security-config.test.js` |
| Clickjacking | `frame-ancestors 'none'` and `X-Frame-Options: DENY` | `tests/security-config.test.js` |
| Downgrade and sniffing | HSTS, `X-Content-Type-Options: nosniff`, strict referrer policy | `tests/security-config.test.js` |

## Account enumeration

Sentinel has no user accounts, login or password reset, so there is no account
enumeration surface to protect. If accounts are added, login and reset responses must
be identical whether or not an account exists, and this section must be updated.

## Data at rest

Sentinel stores no user data. Breach catalogue data is cached in server memory for one
hour and discarded on restart. Rate-limit counters are kept in Upstash Redis under
hashed keys and expire on their own. See `PRIVACY.md`.

## Known limits

- The redaction is pattern-based and can miss identifiers written in unusual ways.
- AI output is not a verified security assessment.
- Google Fonts receives visitors' IP addresses when the page loads.
- Dependencies are not yet scanned automatically. Run `npm audit` before deploying.
