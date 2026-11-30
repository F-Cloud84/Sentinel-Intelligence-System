import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hasConsent } from '../lib/analysis.js';

test('consent must be exactly true', () => {
  assert.equal(hasConsent({ input: 'x', consent: true }), true);
  assert.equal(hasConsent({ input: 'x' }), false, 'missing');
  assert.equal(hasConsent({ input: 'x', consent: 'true' }), false, 'string is not consent');
  assert.equal(hasConsent({ input: 'x', consent: 1 }), false, 'number is not consent');
  assert.equal(hasConsent(undefined), false);
  assert.equal(hasConsent(null), false);
});
