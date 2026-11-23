import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Load the browser helper into a sandbox so we test the real function.
const here = path.dirname(fileURLToPath(import.meta.url));
const src = readFileSync(path.join(here, '..', 'js', 'ui-helpers.js'), 'utf8');
const sandbox = { SEV: { info: { color: '#fff', label: 'INFO' }, high: { color: '#f00', label: 'HIGH' } } };
vm.createContext(sandbox);
vm.runInContext(src, sandbox);

test('escapeHtml neutralises tags and quotes', () => {
  const out = sandbox.escapeHtml('<img src=x onerror="alert(1)">');
  assert.equal(out, '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  assert.ok(!out.includes('<'));
});

test('escapeHtml escapes ampersands and single quotes', () => {
  assert.equal(sandbox.escapeHtml('Tom & \'Jerry\''), 'Tom &amp; &#39;Jerry&#39;');
});

test('sevBadge falls back to info for unknown severities and escapes the class', () => {
  const html = sandbox.sevBadge('"><script>x</script>');
  assert.ok(!html.includes('<script>'));
  assert.match(html, /INFO/);
});
