import { test } from 'node:test';
import assert from 'node:assert/strict';
import { redactIdentifiers, totalRemoved } from '../lib/redact.js';

test('removes email addresses and counts them', () => {
  const r = redactIdentifiers('Mail me at jane.doe+work@example.co.uk or sam@test.org');
  assert.equal(r.text, 'Mail me at [email removed] or [email removed]');
  assert.equal(r.removed.email, 2);
});

test('removes UK and international phone numbers', () => {
  const r = redactIdentifiers('Call 07700 900123 or +44 20 7946 0958 today');
  assert.equal(r.text, 'Call [phone removed] or [phone removed] today');
  assert.equal(r.removed.phone, 2);
});

test('removes card-like long numbers', () => {
  const r = redactIdentifiers('Card 4111 1111 1111 1111 was charged');
  assert.equal(r.text, 'Card [number removed] was charged');
  assert.equal(r.removed.number, 1);
});

test('keeps dates, years and short numbers', () => {
  const text = 'Applied on 12/03/2025, aged 34, in 2024, 3 platforms';
  const r = redactIdentifiers(text);
  assert.equal(r.text, text);
  assert.equal(totalRemoved(r.removed), 0);
});

test('leaves ordinary text alone', () => {
  const r = redactIdentifiers('I use the same username on many platforms.');
  assert.equal(r.text, 'I use the same username on many platforms.');
});

import { analyse } from '../api/analyze.js';

test('the text sent upstream has identifiers removed', async () => {
  let sent = '';
  const fetchImpl = async (_url, init) => {
    sent = JSON.parse(init.body).messages[0].content;
    return { ok: false, status: 500, json: async () => ({}) };
  };
  await assert.rejects(analyse('Contact me at jane@example.com, 07700 900123', { apiKey: 'k', fetchImpl }));
  assert.doesNotMatch(sent, /jane@example\.com/);
  assert.doesNotMatch(sent, /07700 900123/);
  assert.match(sent, /\[email removed\]/);
  assert.match(sent, /\[phone removed\]/);
});
