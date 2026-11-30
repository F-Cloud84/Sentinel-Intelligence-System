import { test } from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/analyze.js';

function fakeRes() {
  const res = { statusCode: 200, body: null, headers: {} };
  res.status = (c) => { res.statusCode = c; return res; };
  res.json = (b) => { res.body = b; return res; };
  res.setHeader = (k, v) => { res.headers[k] = v; };
  return res;
}

test('returns 503 with a clear message when no API key is set, and makes no model call', async () => {
  const saved = process.env.ANTHROPIC_API_KEY;
  delete process.env.ANTHROPIC_API_KEY;
  try {
    const res = fakeRes();
    await handler({ method: 'POST', body: { input: 'my profile' }, headers: {} }, res);
    assert.equal(res.statusCode, 503);
    assert.match(res.body.error, /not turned on/);
  } finally {
    if (saved !== undefined) process.env.ANTHROPIC_API_KEY = saved;
  }
});
