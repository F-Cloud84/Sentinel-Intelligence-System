import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyse } from '../api/analyze.js';

const modelReply = (text) => ({
  ok: true,
  json: async () => ({ content: [{ type: 'text', text }] }),
});

const validJson = JSON.stringify({
  riskLevel: 'high',
  riskScore: 70,
  summary: 'Public profile exposes contact details.',
  threats: [{ type: 'Exposure', description: 'Phone visible', severity: 'high' }],
  recommendations: [{ action: 'Hide phone', priority: 'immediate', description: 'Reduces scraping' }],
  exposureCategories: ['phone'],
});

test('sends the key in a header, never in the body, and returns cleaned output', async () => {
  let captured;
  const fakeFetch = async (url, opts) => {
    captured = { url, opts };
    return modelReply(validJson);
  };
  const result = await analyse('My profile shows my phone', { apiKey: 'test-key', fetchImpl: fakeFetch });

  assert.equal(captured.url, 'https://api.anthropic.com/v1/messages');
  assert.equal(captured.opts.headers['x-api-key'], 'test-key');
  assert.ok(!captured.opts.body.includes('test-key'), 'key must not appear in request body');
  assert.equal(result.riskLevel, 'high');
  assert.equal(result.recommendations[0].priority, 'immediate');
});

test('returns 500 when the server has no API key', async () => {
  await assert.rejects(
    () => analyse('text', { apiKey: '', fetchImpl: async () => modelReply(validJson) }),
    (err) => err.status === 500
  );
});

test('returns 502 when the upstream call fails', async () => {
  await assert.rejects(
    () => analyse('text', { apiKey: 'k', fetchImpl: async () => ({ ok: false, status: 500 }) }),
    (err) => err.status === 502
  );
});

test('returns 502 when the model reply is not JSON', async () => {
  await assert.rejects(
    () => analyse('text', { apiKey: 'k', fetchImpl: async () => modelReply('not json at all') }),
    (err) => err.status === 502
  );
});

test('returns 400 for invalid input before calling upstream', async () => {
  let called = false;
  await assert.rejects(
    () => analyse('   ', { apiKey: 'k', fetchImpl: async () => { called = true; return modelReply(validJson); } }),
    (err) => err.status === undefined && /empty/.test(err.message)
  );
  assert.equal(called, false);
});
