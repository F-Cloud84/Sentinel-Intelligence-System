import { test } from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/analyze.js';

function fakeRes() {
  const headers = {};
  const out = { headers, status: 0, body: null };
  out.setHeader = (k, v) => { headers[k.toLowerCase()] = v; };
  out.status = (code) => { out.code = code; return out; };
  out.json = (body) => { out.body = body; return out; };
  return out;
}

test('responses are never cached and logs omit the submitted text', async () => {
  const saved = process.env.ANTHROPIC_API_KEY;
  delete process.env.ANTHROPIC_API_KEY;
  const logged = [];
  const origLog = console.log;
  console.log = (line) => logged.push(line);
  try {
    const res = fakeRes();
    await handler({ method: 'POST', body: { input: 'my secret jane@example.com', consent: true } }, res);
    assert.equal(res.headers['cache-control'], 'no-store');
    assert.equal(res.code, 503);
  } finally {
    console.log = origLog;
    if (saved !== undefined) process.env.ANTHROPIC_API_KEY = saved;
  }
  assert.equal(logged.length, 1);
  assert.doesNotMatch(logged[0], /jane@example\.com/);
  assert.match(logged[0], /"outcome":"not_configured"/);
});

test('a request without consent is refused and logged as such', async () => {
  process.env.ANTHROPIC_API_KEY = 'test-key';
  const logged = [];
  const origLog = console.log;
  console.log = (line) => logged.push(line);
  try {
    const res = fakeRes();
    await handler({ method: 'POST', body: { input: 'hello' } }, res);
    assert.equal(res.code, 400);
    assert.match(res.body.error, /confirm/);
  } finally {
    console.log = origLog;
    delete process.env.ANTHROPIC_API_KEY;
  }
  assert.match(logged[0], /"outcome":"no_consent"/);
});
