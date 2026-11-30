import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildExplainPrompt, validateExplanation } from '../lib/explain.js';
import { explain } from '../api/explain.js';
import { assessRisk } from '../lib/risk-rules.js';

const allNo = { reusesPasswords: 'no', noTwoFactorOnEmail: 'no', noPasswordManager: 'no', emailUsedAsLogin: 'no', sameUsernameEverywhere: 'no', publicProfileShowsLocation: 'no', knowsOfBreach: 'no', recoveryPhoneOrEmailOld: 'no' };

test('prompt states the fixed score and lists only rule facts', () => {
  const a = assessRisk({ ...allNo, reusesPasswords: 'yes' });
  const p = buildExplainPrompt(a);
  assert.match(p, /Score 25 out of 100/);
  assert.match(p, /R1 Password reuse/);
  assert.match(p, /must not change the score/);
});

test('validation keeps a summary and caps actions', () => {
  const out = validateExplanation({ summary: '  Fine.  ', actions: Array.from({ length: 9 }, (_, i) => ({ title: `t${i}`, detail: 'd' })) });
  assert.equal(out.summary, 'Fine.');
  assert.equal(out.actions.length, 5);
});

test('validation rejects a reply without a summary and drops bad actions', () => {
  assert.throws(() => validateExplanation({ summary: '', actions: [] }), /no summary/);
  const out = validateExplanation({ summary: 'ok', actions: [{ title: '', detail: 'x' }, { title: 'Real', detail: 'yes' }, null] });
  assert.deepEqual(out.actions, [{ title: 'Real', detail: 'yes' }]);
});

test('the score sent to the model is recalculated from the answers', async () => {
  let sent = '';
  const fetchImpl = async (_u, init) => {
    sent = JSON.parse(init.body).messages[0].content;
    return { ok: true, json: async () => ({ content: [{ type: 'text', text: '{"summary":"Explained.","actions":[]}' }], stop_reason: 'end_turn' }) };
  };
  const out = await explain({ answers: { ...allNo, reusesPasswords: 'yes' }, apiKey: 'k', fetchImpl });
  assert.equal(out.assessment.score, 25);
  assert.match(sent, /Score 25 out of 100/);
  assert.equal(out.explanation.summary, 'Explained.');
});

test('invalid model output is refused', async () => {
  const fetchImpl = async () => ({ ok: true, json: async () => ({ content: [{ type: 'text', text: 'not json' }], stop_reason: 'end_turn' }) });
  await assert.rejects(explain({ answers: allNo, apiKey: 'k', fetchImpl }), (e) => e.status === 502);
});
