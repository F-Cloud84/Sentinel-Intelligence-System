import { test } from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/assess.js';

function fakeRes() {
  const headers = {};
  const out = { headers };
  out.setHeader = (k, v) => { headers[k.toLowerCase()] = v; };
  out.status = (code) => { out.code = code; return out; };
  out.json = (body) => { out.body = body; return out; };
  return out;
}

async function quiet(fn) {
  const orig = console.log;
  const lines = [];
  console.log = (l) => lines.push(l);
  try { return { result: await fn(), lines }; } finally { console.log = orig; }
}

test('scores structured answers and returns the rule version', async () => {
  const res = fakeRes();
  await quiet(() => handler({ method: 'POST', body: { answers: { reusesPasswords: 'yes' } } }, res));
  assert.equal(res.code, 200);
  assert.equal(res.body.score, 25);
  assert.equal(res.body.method, 'deterministic-rules-v1');
  assert.equal(res.headers['cache-control'], 'no-store');
});

test('rejects non-object answers', async () => {
  const res = fakeRes();
  await quiet(() => handler({ method: 'POST', body: { answers: ['yes'] } }, res));
  assert.equal(res.code, 400);
});

test('GET returns the question list', async () => {
  const res = fakeRes();
  await quiet(() => handler({ method: 'GET', body: {} }, res));
  assert.equal(res.code, 200);
  assert.ok(res.body.signals.reusesPasswords);
});

test('rejects PUT', async () => {
  const res = fakeRes();
  await quiet(() => handler({ method: 'PUT', body: {} }, res));
  assert.equal(res.code, 405);
});

test('logs outcome only, never the answers', async () => {
  const res = fakeRes();
  const { lines } = await quiet(() => handler({ method: 'POST', body: { answers: { knowsOfBreach: 'yes' } } }, res));
  assert.equal(lines.length, 1);
  assert.match(lines[0], /"event":"assess"/);
  assert.doesNotMatch(lines[0], /knowsOfBreach/);
});
