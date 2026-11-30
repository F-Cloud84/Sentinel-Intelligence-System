import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hashIp } from '../lib/ratelimit.js';

test('hashed IP is stable for the same address and differs between addresses', () => {
  assert.equal(hashIp('203.0.113.7', 's'), hashIp('203.0.113.7', 's'));
  assert.notEqual(hashIp('203.0.113.7', 's'), hashIp('203.0.113.8', 's'));
});

test('hashed IP does not contain the address and depends on the secret', () => {
  const h = hashIp('203.0.113.7', 'secret-a');
  assert.match(h, /^[0-9a-f]{32}$/);
  assert.equal(h.includes('203.0.113.7'), false);
  assert.notEqual(h, hashIp('203.0.113.7', 'secret-b'));
});

import { checkRateLimit } from '../lib/ratelimit.js';

test('the Redis key holds a hash, never the raw IP address', async () => {
  const sent = [];
  const fetchImpl = async (_url, init) => {
    sent.push(init.body);
    return { ok: true, json: async () => [{ result: 1 }, { result: 1 }, { result: 1 }, { result: 1 }] };
  };
  await checkRateLimit({
    ip: '198.51.100.23',
    env: { UPSTASH_REDIS_REST_URL: 'https://x.example', UPSTASH_REDIS_REST_TOKEN: 'tok' },
    fetchImpl,
  });
  assert.equal(sent.join('').includes('198.51.100.23'), false);
  assert.match(sent.join(''), /analyze:ip:[0-9a-f]{32}/);
});
