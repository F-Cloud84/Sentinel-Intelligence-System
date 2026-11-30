/**
 * POST /api/assess
 * GET returns the questions. POST body: { "answers": { "reusesPasswords": "yes" | "no" | "unknown", ... } }
 *
 * Deterministic scoring only. No AI call, no external lookup, nothing stored.
 * Accepts structured answers only, so there is no free text to redact.
 */
import { assessRisk, SIGNALS } from '../lib/risk-rules.js';
import { auditEvent } from '../lib/audit.js';

export default async function handler(req, res) {
  const started = Date.now();
  res.setHeader('Cache-Control', 'no-store');
  const done = (status, body, outcome) => {
    auditEvent('assess', { outcome, status, durationMs: Date.now() - started });
    return res.status(status).json(body);
  };

  // GET returns the questions, so the page and the rules share one list.
  if (req.method === 'GET') {
    return done(200, { signals: SIGNALS, answers: ['yes', 'no', 'unknown'] }, 'questions');
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return done(405, { error: 'method not allowed' }, 'method_not_allowed');
  }
  const answers = req.body?.answers;
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
    return done(400, { error: 'answers must be an object' }, 'invalid_input');
  }
  return done(200, { ...assessRisk(answers), method: 'deterministic-rules-v1' }, 'ok');
}
