# Privacy notes

Sentinel is designed so that it does not create a new privacy problem while
trying to reduce one. This file says exactly what happens to data.

## What Sentinel stores

Nothing. Sentinel has no user accounts and no database. Text typed into the AI
Analysis tab is not written to disk, logged, or kept after the response is returned.

## What leaves the browser

| Data | Where it goes | Why |
| --- | --- | --- |
| Text you type into the AI tab, after identifiers are removed | Our server, then the AI provider (Anthropic) | To produce a risk analysis |
| Your IP address | Our server, and a rate-limit store (Upstash Redis) | To limit how often one visitor can run analyses. Stored only as a keyed hash, for 10 minutes |
| Nothing from you | Have I Been Pwned | The breach catalogue is fetched by the server; no visitor data is sent |
| Font requests | Google Fonts | Loads the typefaces. Google receives your IP address, as with any font request |

## Identifiers removed before sending

Before text is sent to the AI provider, the server replaces:

- email addresses
- phone numbers
- long digit sequences such as card or account numbers

Each removal is counted and shown to you. Removal is pattern-based, so it can miss
identifiers written in unusual ways. Please do not include full names or anything
you would not share with a third party.

## Consent

The AI tab cannot run until you tick the consent box. The server also refuses any
request that does not confirm consent, so the check cannot be skipped by calling the
endpoint directly.

## Retention

| Data | How long |
| --- | --- |
| Text you submit | Not kept; discarded when the response is returned |
| Hashed IP rate-limit counter | Expires after 10 minutes (daily counter: 24 hours) |
| Breach catalogue cache | In server memory for one hour |
| Audit log lines | Event type, outcome and timing only. Never the text submitted. Kept by the hosting provider's log retention |

## Your control

- Clear the text box, or close the tab. Nothing needs deleting because nothing is stored.
- Untick the consent box to stop the text being sent.

## Limits of this design

- AI output is not a verified security assessment. It can be wrong.
- Sentinel does not check whether an email address or account belongs to you.
- If you add accounts or storage in future, this file and `SECURITY.md` must be
  updated before release.
