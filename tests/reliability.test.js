import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateAnalysis, assertComplete } from '../lib/analysis.js';
import { analyse } from '../api/analyze.js';
import { getBreaches, resetCache } from '../api/breaches.js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const fixture = JSON.parse(readFileSync(path.join(here, 'fixtures', 'breaches-synthetic.json'), 'utf8'));
const modelReply = (text, extra = {}) => ({
  ok: true,
  json: async () => ({ content: [{ type: 'text', text }], ...extra }),
});

beforeEach(() => resetCache());

test('validateAnalysis does not invent a risk level or score', () => {
  assert.throws(
    () => validateAnalysis({ summary: 'x', threats: [], recommendations: [] }),
    /missing a valid risk level or score/
  );
  assert.throws(
    () => validateAnalysis({ riskLevel: 'extreme', riskScore: 40, summary: 'x' }),
    /missing a valid risk level or score/
  );
});

test('validateAnalysis requires a non-empty summary', () => {
  assert.throws(
    () => validateAnalysis({ riskLevel: 'low', riskScore: 10, summary: '   ' }),
    /missing a summary/
  );
});

test('validateAnalysis drops threats and recommendations with invalid labels', () => {
  const out = validateAnalysis({
    riskLevel: 'low',
    riskScore: 12,
    summary: 'Little exposure found in the text.',
    threats: [
      { type: 'Good', description: 'kept', severity: 'low' },
      { type: 'Guessed', description: 'dropped', severity: 'bogus' },
    ],
    recommendations: [
      { action: 'Keep', priority: 'soon', description: 'kept' },
      { action: 'Guessed', priority: 'whenever', description: 'dropped' },
    ],
  });
  assert.equal(out.threats.length, 1);
  assert.equal(out.threats[0].type, 'Good');
  assert.equal(out.recommendations.length, 1);
  assert.equal(out.recommendations[0].action, 'Keep');
});

test('assertComplete reports a reply cut short at the token limit', () => {
  assert.throws(
    () => assertComplete({ stop_reason: 'max_tokens' }),
    (err) => err.status === 502 && /cut short/.test(err.message)
  );
  assert.doesNotThrow(() => assertComplete({ stop_reason: 'end_turn' }));
});

test('analyse returns a clear timeout error when the model is too slow', async () => {
  const timeout = Object.assign(new Error('timed out'), { name: 'TimeoutError' });
  await assert.rejects(
    () => analyse('text', { apiKey: 'k', fetchImpl: async () => { throw timeout; } }),
    (err) => err.status === 502 && err.message === 'analysis timed out'
  );
});

test('analyse sends an abort signal so requests cannot hang', async () => {
  let signal;
  await analyse('text', {
    apiKey: 'k',
    fetchImpl: async (_url, opts) => {
      signal = opts.signal;
      return modelReply(JSON.stringify({ riskLevel: 'low', riskScore: 5, summary: 'ok' }));
    },
  });
  assert.ok(signal, 'an AbortSignal should be passed');
});

test('analyse reports a truncated model reply, not a generic failure', async () => {
  await assert.rejects(
    () => analyse('text', {
      apiKey: 'k',
      fetchImpl: async () => modelReply('{"riskLevel":"hi', { stop_reason: 'max_tokens' }),
    }),
    (err) => err.status === 502 && /cut short/.test(err.message)
  );
});

test('getBreaches serves the last good copy, marked stale, when upstream fails', async () => {
  const ok = async () => ({ ok: true, json: async () => fixture });
  const down = async () => ({ ok: false, status: 503 });

  const first = await getBreaches({ fetchImpl: ok, useCache: false });
  assert.equal(first.stale, false);

  const second = await getBreaches({ fetchImpl: down, useCache: false });
  assert.equal(second.stale, true);
  assert.equal(second.fetchedAt, first.fetchedAt, 'stale copy keeps its original fetch time');
  assert.equal(second.count, first.count);
});

test('getBreaches errors when upstream fails and nothing has been saved yet', async () => {
  await assert.rejects(
    () => getBreaches({ fetchImpl: async () => { throw new Error('network down'); }, useCache: false }),
    (err) => err.status === 502
  );
});
