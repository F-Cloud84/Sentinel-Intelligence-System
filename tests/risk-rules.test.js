import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assessRisk, RULES, SIGNALS } from '../lib/risk-rules.js';

const allNo = Object.fromEntries(Object.keys(SIGNALS).map((k) => [k, 'no']));

test('all answers "no" gives zero score, low level and no findings', () => {
  const r = assessRisk(allNo);
  assert.equal(r.score, 0);
  assert.equal(r.level, 'low');
  assert.equal(r.findings.length, 0);
});

test('each finding cites the rule and the signal that triggered it', () => {
  const r = assessRisk({ ...allNo, reusesPasswords: 'yes' });
  assert.equal(r.findings.length, 1);
  assert.equal(r.findings[0].id, 'R1');
  assert.equal(r.findings[0].signal, 'reusesPasswords');
  assert.match(r.findings[0].rationale, /breach of one site/);
});

test('the same answers always give the same result', () => {
  const answers = { ...allNo, reusesPasswords: 'yes', noTwoFactorOnEmail: 'yes' };
  assert.deepEqual(assessRisk(answers), assessRisk({ ...answers }));
});

test('setting a risky answer never lowers the score', () => {
  const base = assessRisk(allNo).score;
  for (const rule of RULES) {
    assert.ok(assessRisk({ ...allNo, [rule.signal]: 'yes' }).score >= base, rule.id);
  }
});

test('score is capped at 100 and levels follow the thresholds', () => {
  const all = Object.fromEntries(Object.keys(SIGNALS).map((k) => [k, 'yes']));
  const r = assessRisk(all);
  assert.equal(r.score, 100);
  assert.equal(r.level, 'high');
  // 25 + 20 = 45 is medium; adding a known breach (15) reaches 60, which is high.
  assert.equal(assessRisk({ ...allNo, reusesPasswords: 'yes', noTwoFactorOnEmail: 'yes' }).level, 'medium');
  assert.equal(assessRisk({ ...allNo, reusesPasswords: 'yes', noTwoFactorOnEmail: 'yes', knowsOfBreach: 'yes' }).level, 'high');
  assert.equal(assessRisk({ ...allNo, reusesPasswords: 'yes' }).level, 'low');
});

test('unknown answers do not raise the score but lower confidence', () => {
  const unknown = Object.fromEntries(Object.keys(SIGNALS).map((k) => [k, 'unknown']));
  const r = assessRisk(unknown);
  assert.equal(r.score, 0);
  assert.equal(r.answered, 0);
  assert.equal(r.confidence, 'low');
  assert.equal(assessRisk(allNo).confidence, 'high');
});

test('missing or invalid answers are treated as unknown', () => {
  const r = assessRisk({ reusesPasswords: 'maybe', noTwoFactorOnEmail: true });
  assert.equal(r.answered, 0);
  assert.equal(r.findings.length, 0);
});
