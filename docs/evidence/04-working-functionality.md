# 4. Working functionality

## Verified in a browser

| Feature | How it was checked | Evidence |
| --- | --- | --- |
| Dashboard overview (demo data) | Loaded locally | [01](screenshots/01-overview-demo-data.png) |
| Threat detail expands and collapses | Clicked in a browser under the Content Security Policy | [02](screenshots/02-threat-detail-demo-data.png) |
| AI analysis consent gate | Button stays disabled until text and consent are both present | [03](screenshots/03-ai-consent-gate.png) |
| Risk check questions and score | Browser test with mocked API responses, under the policy | Not captured as a screenshot. The check used mocked responses |

## Verified by automated tests

- Scoring rules, thresholds, monotonicity and confidence (`risk-rules.test.js`)
- Explanation prompt, validation, and server-side score recalculation (`explain.test.js`)
- Consent, identifier removal, hashed IPs, audit log and headers (see `06-testing.md`)

## Not verified

- The AI features against the live Anthropic service. They need `ANTHROPIC_API_KEY` in the
  deployment. Without it, the endpoints return a clear "not turned on" message.
- The production deployment. The Vercel preview is protected by login, and no production
  promotion has been confirmed.
- Breach lookups per person. These are not built.

## Screenshots show demo data

The dashboard tabs show invented people and figures. The footer and the demonstration banner on the
page say so.
