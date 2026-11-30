# 6. Testing

## Automated tests

`npm test` runs Node's built-in test runner over `tests/*.test.js`.

**Result on `main` at commit `a2f034c`: 77 tests, 77 pass, 0 fail.** No network access is needed.

| Test file | Tests |
| --- | --- |
| `analyse-endpoint.test.js` | 5 |
| `analysis.test.js` | 8 |
| `analyze-handler.test.js` | 1 |
| `assess-handler.test.js` | 5 |
| `audit.test.js` | 1 |
| `breaches.test.js` | 5 |
| `consent.test.js` | 1 |
| `escape.test.js` | 3 |
| `explain.test.js` | 5 |
| `handler-privacy.test.js` | 2 |
| `iphash.test.js` | 3 |
| `prompt-injection.test.js` | 4 |
| `ratelimit.test.js` | 8 |
| `redact.test.js` | 6 |
| `reliability.test.js` | 9 |
| `risk-rules.test.js` | 7 |
| `security-config.test.js` | 4 |

## Other checks

| Check | Command | Result |
| --- | --- | --- |
| Lint | `npm run lint` | 0 errors, 22 warnings (existing unused-variable warnings) |
| Production build | `npm run build` | Succeeds |
| Dependency audit | `npm audit --omit=dev` | 0 vulnerabilities |
| CI | `.github/workflows/ci.yml` | Runs lint, tests and build on push and pull request. Not yet confirmed on GitHub |
| Browser under the Content Security Policy | Playwright, served with the policy from `vercel.json` | Tabs, threat cards, AI consent gate and Risk check work. No policy violations |

## Security checks and their tests

| Control | Test file |
| --- | --- |
| Consent required on the server | `consent.test.js`, `handler-privacy.test.js` |
| Identifiers removed before sending | `redact.test.js` |
| Visitor IPs stored only as keyed hashes | `iphash.test.js` |
| Logs record outcome only, never text | `audit.test.js`, `handler-privacy.test.js` |
| No caching of responses | `handler-privacy.test.js` |
| Prompt delimiters cannot be closed by user text | `prompt-injection.test.js` |
| Strict policy: no inline scripts, framing denied | `security-config.test.js` |
| Output escaped before display | `escape.test.js` |
| Model output validated against a fixed shape | `analysis.test.js`, `explain.test.js` |
| Score cannot be set by the browser | `explain.test.js` |

## Not done

- No penetration test or independent security review.
- No fuzz testing of the API inputs.
- No load testing of the rate limits.
- The CI workflow has not yet been seen running on GitHub.

## Defects found and fixed during development

- The prompt delimiter could be closed by user text. A reproduction test was written first, then the
  fix was made (`prompt-injection.test.js`).
- The rate limiter stored raw IP addresses. Replaced with keyed hashes (`iphash.test.js`).
- The Risk check threshold test assumed the wrong total. Corrected to match the rule weights.
- Demo screenshots were committed by mistake and then removed (commit `7c8ca51`).
