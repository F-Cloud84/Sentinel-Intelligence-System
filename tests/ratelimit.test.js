import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRateLimit, clientIp, PER_IP_LIMIT, GLOBAL_LIMIT } from '../lib/ratelimit.js';

const env = { UPSTASH_REDIS_REST_URL: 'https://redis.example', UPSTASH_REDIS_REST_TOKEN: 'tok' };
const counts = (ip, day) => ({
  ok: true,
  json: async () => [{ result: ip }, { result: 1 }, { result: day }, { result: 1 }],
});

test('is off when Redis is not configured', async () => {
  let called = false;
  const out = await checkRateLimit({ ip: '1.2.3.4', env: {}, fetchImpl: async () => { called = true; } });
  assert.equal(out.allowed, true);
  assert.equal(out.configured, false);
  assert.equal(called, false);
});

test('sends one pipeline request with the token in a header', async () => {
  let captured;
  await checkRateLimit({
    ip: '1.2.3.4',
    env,
    fetchImpl: async (url, opts) => { captured = { url, opts }; return counts(1, 1); },
  });
  assert.equal(captured.url, 'https://redis.example/pipeline');
  assert.equal(captured.opts.headers.authorization, 'Bearer tok');
  assert.ok(!captured.opts.body.includes('tok'), 'token must not be in the body');
});

test('allows a visitor up to the per-IP limit', async () => {
  const out = await checkRateLimit({ ip: '1.2.3.4', env, fetchImpl: async () => counts(PER_IP_LIMIT, 5) });
  assert.equal(out.allowed, true);
});

test('blocks a visitor over the per-IP limit', async () => {
  const out = await checkRateLimit({ ip: '1.2.3.4', env, fetchImpl: async () => counts(PER_IP_LIMIT + 1, 5) });
  assert.equal(out.allowed, false);
  assert.equal(out.reason, 'visitor');
});

test('blocks everyone once the daily total is over the global limit', async () => {
  const out = await checkRateLimit({ ip: '1.2.3.4', env, fetchImpl: async () => counts(1, GLOBAL_LIMIT + 1) });
  assert.equal(out.allowed, false);
  assert.equal(out.reason, 'daily');
});

test('refuses requests when Redis cannot be reached (fails closed)', async () => {
  const out = await checkRateLimit({
    ip: '1.2.3.4',
    env,
    fetchImpl: async () => { throw new Error('network down'); },
  });
  assert.equal(out.allowed, false);
  assert.equal(out.reason, 'unavailable');
});

test('refuses requests when Redis returns an error status', async () => {
  const out = await checkRateLimit({ ip: '1.2.3.4', env, fetchImpl: async () => ({ ok: false, status: 500 }) });
  assert.equal(out.allowed, false);
  assert.equal(out.reason, 'unavailable');
});

test('reads the client IP from the first x-forwarded-for entry', () => {
  assert.equal(clientIp({ headers: { 'x-forwarded-for': '203.0.113.7, 10.0.0.1' } }), '203.0.113.7');
  assert.equal(clientIp({ headers: {} }), 'unknown');
});
