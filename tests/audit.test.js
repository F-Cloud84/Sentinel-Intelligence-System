import { test } from 'node:test';
import assert from 'node:assert/strict';
import { auditEvent } from '../lib/audit.js';

test('audit record keeps outcome and timing, not text', () => {
  const lines = [];
  const rec = auditEvent('analyse', { outcome: 'ok', status: 200, durationMs: 812, input: 'jane@example.com' }, (l) => lines.push(l));
  assert.equal(rec.input, undefined, 'unlisted field dropped');
  assert.equal(lines.length, 1);
  assert.doesNotMatch(lines[0], /jane@example\.com/);
  const parsed = JSON.parse(lines[0]);
  assert.equal(parsed.event, 'analyse');
  assert.equal(parsed.outcome, 'ok');
  assert.equal(parsed.durationMs, 812);
});
