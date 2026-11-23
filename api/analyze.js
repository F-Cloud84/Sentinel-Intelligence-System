/**
 * POST /api/analyze
 * Body: { "input": "<description>" }
 *
 * The Anthropic API key lives only on the server (ANTHROPIC_API_KEY).
 * The browser never sees it and never calls Anthropic directly.
 */
import {
  validateInput,
  buildPrompt,
  parseModelJson,
  validateAnalysis,
} from '../lib/analysis.js';

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514';

/**
 * Core logic, separated from the HTTP handler so it can be tested with a fake fetch.
 * @param {unknown} input
 * @param {{ apiKey: string, fetchImpl?: typeof fetch }} options
 */
export async function analyse(input, { apiKey, fetchImpl = fetch }) {
  const text = validateInput(input);
  if (!apiKey) throw Object.assign(new Error('server is not configured'), { status: 500 });

  const res = await fetchImpl('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1000,
      messages: [{ role: 'user', content: buildPrompt(text) }],
    }),
  });
  if (!res.ok) throw Object.assign(new Error('upstream error'), { status: 502 });

  const data = await res.json();
  const reply = (data.content || []).map((b) => b.text || '').join('');
  let parsed;
  try {
    parsed = parseModelJson(reply);
  } catch {
    throw Object.assign(new Error('model returned invalid JSON'), { status: 502 });
  }
  return validateAnalysis(parsed);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method not allowed' });
  }
  try {
    const result = await analyse(req.body?.input, { apiKey: process.env.ANTHROPIC_API_KEY });
    return res.status(200).json({ ...result, meta: { model: MODEL, generatedAt: new Date().toISOString(), note: 'AI-generated; not a verified security assessment.' } });
  } catch (err) {
    const status = err.status || 400;
    const message = status >= 500 ? 'analysis unavailable' : err.message;
    return res.status(status).json({ error: message });
  }
}
