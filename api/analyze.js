/**
 * POST /api/analyze
 * Body: { "input": "<description>" }
 *
 * The Anthropic API key lives only on the server (ANTHROPIC_API_KEY).
 * The browser never sees it and never calls Anthropic directly.
 */
import {
  hasConsent,
  validateInput,
  buildPrompt,
  parseModelJson,
  validateAnalysis,
  assertComplete,
} from '../lib/analysis.js';
import { checkRateLimit, clientIp, PER_IP_WINDOW_S } from '../lib/ratelimit.js';
import { redactIdentifiers, totalRemoved } from '../lib/redact.js';

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514';
/** Give up on the upstream model after this long, so the page never hangs. */
export const UPSTREAM_TIMEOUT_MS = 25000;

/**
 * Core logic, separated from the HTTP handler so it can be tested with a fake fetch.
 * @param {unknown} input
 * @param {{ apiKey: string, fetchImpl?: typeof fetch }} options
 */
export async function analyse(input, { apiKey, fetchImpl = fetch }) {
  const checked = validateInput(input);
  const { text: redacted, removed } = redactIdentifiers(checked);
  if (!apiKey) throw Object.assign(new Error('server is not configured'), { status: 500 });

  let res;
  try {
    res = await fetchImpl('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1000,
        messages: [{ role: 'user', content: buildPrompt(redacted) }],
      }),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch (err) {
    const timedOut = err?.name === 'TimeoutError' || err?.name === 'AbortError';
    throw Object.assign(new Error(timedOut ? 'analysis timed out' : 'upstream error'), { status: 502 });
  }
  if (!res.ok) throw Object.assign(new Error('upstream error'), { status: 502 });

  const data = await res.json();
  assertComplete(data);
  const reply = (data.content || []).map((b) => b.text || '').join('');
  let parsed;
  try {
    parsed = parseModelJson(reply);
  } catch {
    throw Object.assign(new Error('model returned invalid JSON'), { status: 502 });
  }
  try {
    return { ...validateAnalysis(parsed), removed: { ...removed, total: totalRemoved(removed) } };
  } catch (err) {
    throw Object.assign(new Error(err.message), { status: 502 });
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method not allowed' });
  }
  // No key means AI is switched off for this deployment. Say so plainly, and make no calls.
  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(503).json({ error: 'AI analysis is not turned on for this test version yet.' });
  }

  // Refuse before any model call or rate-limit lookup unless the user has consented.
  if (!hasConsent(req.body)) {
    return res.status(400).json({ error: 'Please confirm you agree to the text being sent for analysis.' });
  }

  // Check the limit before any model call, so refused requests cost nothing.
  const limit = await checkRateLimit({ ip: clientIp(req) });
  if (!limit.allowed) {
    const messages = {
      visitor: 'You have reached the limit for now. Please try again in about 10 minutes.',
      daily: 'The daily limit for AI analysis has been reached. Please try again tomorrow.',
      unavailable: 'Analysis is temporarily unavailable. Please try again later.',
    };
    if (limit.reason === 'visitor') res.setHeader('Retry-After', String(PER_IP_WINDOW_S));
    return res.status(limit.reason === 'unavailable' ? 503 : 429).json({ error: messages[limit.reason] });
  }

  try {
    const result = await analyse(req.body?.input, { apiKey: process.env.ANTHROPIC_API_KEY });
    return res.status(200).json({ ...result, meta: { model: MODEL, generatedAt: new Date().toISOString(), note: 'AI-generated; not a verified security assessment.' } });
  } catch (err) {
    const status = err.status || 400;
    // 502 messages are all written in this code (timeouts, truncation, bad output),
    // so they are safe to show. Other 5xx errors stay generic.
    const message = status >= 500 && status !== 502 ? 'analysis unavailable' : err.message;
    return res.status(status).json({ error: message });
  }
}
