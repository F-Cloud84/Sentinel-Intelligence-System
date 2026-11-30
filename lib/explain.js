/**
 * Prompt and validation for the AI explanation of a deterministic assessment.
 * The model receives only rule IDs, titles and severities, never free text from the user,
 * and it is told not to change the score or level.
 */
import { RULES } from './risk-rules.js';

const MAX_ACTIONS = 5;

/**
 * @param {ReturnType<import('./risk-rules.js').assessRisk>} assessment
 */
export function buildExplainPrompt(assessment) {
  const findings = assessment.findings.length
    ? assessment.findings.map((f) => `- ${f.id} ${f.title} (severity: ${f.severity})`).join('\n')
    : '- no risky answers were given';
  return `You are Sentinel AI, explaining an identity-risk result.

A deterministic rules engine has already scored this person. Score ${assessment.score} out of 100, level ${assessment.level}, confidence ${assessment.confidence}. You must not change the score, the level or the findings. Explain them in plain language and suggest practical steps.

<findings>
${findings}
</findings>

Return ONLY a JSON object, with no markdown and no commentary, in this shape:
{"summary": "<2-3 sentences>", "actions": [{"title": "<short title>", "detail": "<one sentence>"}]}
Use at most ${MAX_ACTIONS} actions.`;
}

/**
 * Check the model's reply. Anything outside the expected shape is dropped or cut short.
 * @param {unknown} raw
 * @returns {{ summary: string, actions: { title: string, detail: string }[] }}
 */
export function validateExplanation(raw) {
  if (!raw || typeof raw !== 'object') throw new Error('model reply was not an object');
  const summary = typeof raw.summary === 'string' ? raw.summary.trim().slice(0, 600) : '';
  if (!summary) throw new Error('model reply had no summary');
  const actions = (Array.isArray(raw.actions) ? raw.actions : [])
    .filter((a) => a && typeof a.title === 'string' && typeof a.detail === 'string' && a.title.trim())
    .slice(0, MAX_ACTIONS)
    .map((a) => ({ title: a.title.trim().slice(0, 120), detail: a.detail.trim().slice(0, 300) }));
  return { summary, actions };
}

/** Only rule IDs that exist are passed on. Stops a crafted request adding fake findings. */
export function knownRuleIds() {
  return new Set(RULES.map((r) => r.id));
}
