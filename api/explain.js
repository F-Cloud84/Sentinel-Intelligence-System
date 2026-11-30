/**
 * POST /api/explain
 * Body: { "answers": { ... }, "consent": true }
 *
 * The score is recalculated here from the answers. The browser's view of the score is never
 * trusted. The model only explains the result, it does not decide it.
 */
import { assessRisk } from '../lib/risk-rules.js';
import { buildExplainPrompt, validateExplanation } from '../lib/explain.js';
import { hasConsent, parseModelJson, assertComplete } from '../lib/analysis.js';
import { checkRateLimit, clientIp, PER_IP_WINDOW_S } from '../lib/ratelimit.js';
import { auditEvent } from '../lib/audit.js';

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514';
export const UPSTREAM_TIMEOUT_MS = 25000;

/**
 * @param {{ answers: object, apiKey: string, fetchImpl?: typeof fetch }} options
 */
export async function explain({ answers, apiKey, fetchImpl = fetch }) {
  if (!apiKey) throw Object.assign(new Error('server is not configured'), { status: 500 });
  const assessment = assessRisk(answers);
  let res;
  try {
    res = await fetchImpl('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: MODEL, max_tokens: 800, messages: [{ role: 'user', content: buildExplainPrompt(assessment) }] }),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch (err) {
    const timedOut = err?.name === 'TimeoutError' || err?.name === 'AbortError';
    throw Object.assign(new Error(timedOut ? 'explanation timed out' : 'upstream error'), { status: 502 });
  }
  if (!res.ok) throw Object.assign(new Error('upstream error'), { status: 502 });
  const data = await res.json();
  assertComplete(data);
  const reply = (data.content || []).map((b) => b.text || '').join('');
  let explanation;
  try {
    explanation = validateExplanation(parseModelJson(reply));
  } catch (err) {
    throw Object.assign(new Error(err.message || 'model returned invalid JSON'), { status: 502 });
  }
  return { assessment, explanation };
}

export default async function handler(req, res) {
  const started = Date.now();
  res.setHeader('Cache-Control', 'no-store');
  const done = (status, body, outcome) => {
    auditEvent('explain', { outcome, status, durationMs: Date.now() - started });
    return res.status(status).json(body);
  };

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return done(405, { error: 'method not allowed' }, 'method_not_allowed');
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return done(503, { error: 'AI explanation is not turned on for this deployment yet.' }, 'not_configured');
  }
  if (!hasConsent(req.body)) {
    return done(400, { error: 'Please confirm you agree to the explanation being generated.' }, 'no_consent');
  }
  const answers = req.body?.answers;
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
    return done(400, { error: 'answers must be an object' }, 'invalid_input');
  }
  const limit = await checkRateLimit({ ip: clientIp(req) });
  if (!limit.allowed) {
    if (limit.reason === 'visitor') res.setHeader('Retry-After', String(PER_IP_WINDOW_S));
    const status = limit.reason === 'unavailable' ? 503 : 429;
    return done(status, { error: 'Explanation is unavailable right now. Please try again later.' }, `limited_${limit.reason}`);
  }
  try {
    const result = await explain({ answers, apiKey: process.env.ANTHROPIC_API_KEY });
    return done(200, { ...result, meta: { model: MODEL, note: 'AI explanation of a rules-based score. The score was not produced by the AI.' } }, 'ok');
  } catch (err) {
    const status = err.status || 400;
    const message = status >= 500 && status !== 502 ? 'explanation unavailable' : err.message;
    return done(status, { error: message }, status >= 500 ? 'upstream_error' : 'invalid_input');
  }
}
