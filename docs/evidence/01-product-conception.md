# 1. Product conception

## The problem

People are exposed to identity risk through choices they make without seeing the consequences:
reusing passwords, using one email address everywhere, and leaving recovery details out of date.
Breaches are public, but most people have no simple way to connect a breach to their own
habits, or to learn which changes reduce risk most.

## What Sentinel does about it

- Asks a short set of questions about habits (reuse, recovery, public profile details).
- Scores the answers with fixed, explained rules, so the reasons are visible.
- Lets the user ask an AI model for a plain-language explanation and next steps.
- Shows public breach history as context, without checking any individual.

## Objectives

1. Explain identity risk in terms a non-specialist can act on.
2. Keep the score explainable and repeatable. The AI explains results but does not produce them.
3. Do not create a new privacy problem while trying to reduce one. Consent is required before text
   is sent to an AI service, identifiers are removed first, and nothing is stored.

## Scope today

A demonstration. The dashboard shows invented data. No user accounts or stored scans exist.

## Why it was built

The growing scale of cyber threats is making people feel unsafe. Children's photos are being
taken and misused by predators, and phone hacking is becoming more common. Sentinel was built to
help people check their exposure to these threats and to give them a detailed analysis of what
they can do about it.

[Optional: add a personal reason for building Sentinel, in the author's own words.]
