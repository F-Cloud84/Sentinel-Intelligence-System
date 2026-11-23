import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { stripHtml, normaliseBreaches, ATTRIBUTION } from '../lib/breaches.js';
import { getBreaches, resetCache } from '../api/breaches.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const fixture = JSON.parse(readFileSync(path.join(here, 'fixtures', 'breaches-synthetic.json'), 'utf8'));
const FETCHED = '2026-11-23T10:00:00.000Z';

test('stripHtml removes tags and decodes common entities', () => {
  assert.equal(stripHtml('<p>A <b>b</b> &amp; c</p>'), 'A b & c');
});

test('normaliseBreaches keeps dates, adds attribution and timestamp', () => {
  const out = normaliseBreaches(fixture, FETCHED);
  assert.equal(out.count, 2);
  assert.equal(out.fetchedAt, FETCHED);
  assert.equal(out.attribution, ATTRIBUTION);
  assert.equal(out.items[0].breachDate, '2019-03-14');
  assert.equal(out.items[0].description, 'Synthetic fixture. A made-up breach used only for tests.');
  assert.equal(out.items[1].pwnCount, null);
});

test('normaliseBreaches rejects a non-array upstream response', () => {
  assert.throws(() => normaliseBreaches({ error: 'nope' }, FETCHED), /unexpected upstream shape/);
});

test('getBreaches caches for an hour and refetches after', async () => {
  resetCache();
  let calls = 0;
  const fakeFetch = async () => {
    calls += 1;
    return { ok: true, json: async () => fixture };
  };
  let time = new Date('2026-11-23T10:00:00Z');
  const now = () => time;

  await getBreaches({ fetchImpl: fakeFetch, now });
  await getBreaches({ fetchImpl: fakeFetch, now });
  assert.equal(calls, 1, 'second call inside the hour uses cache');

  time = new Date('2026-11-23T11:01:00Z');
  await getBreaches({ fetchImpl: fakeFetch, now });
  assert.equal(calls, 2, 'refetches after the hour');
});

test('getBreaches reports 502 when upstream fails', async () => {
  resetCache();
  await assert.rejects(
    () => getBreaches({ fetchImpl: async () => ({ ok: false, status: 503 }), useCache: false }),
    (err) => err.status === 502
  );
});
