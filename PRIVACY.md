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

## What the AI provider does with the text

Anthropic is a third-party processor. Under its standard API terms, Anthropic automatically
deletes inputs and outputs from its backend within 30 days of receipt or generation.
Exceptions include a zero data retention agreement, retention needed to enforce its Usage
Policy, and retention required by law. Flagged content can be kept for up to two years.
Source: Anthropic privacy centre, "How long do you store commercial API data"
(https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-commercial-api-data),
and the retention article (https://support.claude.com/en/articles/10023548-how-long-do-you-store-my-data).

Sentinel does not hold a zero data retention agreement with Anthropic. Anyone deploying
Sentinel should check their own agreement, because the terms above are the standard
ones, not a contract. Visitors should assume the text may be kept by the provider for
up to 30 days, even though Sentinel itself keeps nothing.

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
- The prompt separates the visitor's text from instructions, and that text cannot end its
  own delimited section. This reduces prompt injection but does not eliminate it. AI output
  is treated as untrusted, validated against a fixed shape and escaped before display.
