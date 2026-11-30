import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const vercel = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
const headers = Object.fromEntries(vercel.headers[0].headers.map((h) => [h.key, h.value]));
const csp = headers['Content-Security-Policy'];

test('security headers are set for every path', () => {
  assert.equal(vercel.headers[0].source, '/(.*)');
  assert.equal(headers['X-Content-Type-Options'], 'nosniff');
  assert.equal(headers['X-Frame-Options'], 'DENY');
  assert.match(headers['Strict-Transport-Security'], /max-age=\d+/);
});

test('CSP does not allow inline or eval scripts', () => {
  const scriptSrc = csp.split(';').find((d) => d.trim().startsWith('script-src'));
  assert.equal(scriptSrc.includes('unsafe-inline'), false);
  assert.equal(scriptSrc.includes('unsafe-eval'), false);
  assert.match(csp, /object-src 'none'/);
  assert.match(csp, /frame-ancestors 'none'/);
});

test('index.html has no inline event handlers', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(html, /\son[a-z]+\s*=\s*["']/i);
});

test('dynamic markup has no inline event handlers either', () => {
  for (const file of ['../js/threats.js', '../js/ai-analysis.js', '../js/footprint.js', '../js/breaches-panel.js']) {
    const src = readFileSync(new URL(file, import.meta.url), 'utf8');
    assert.doesNotMatch(src, /\son(click|change|input|load|error)\s*=/, file);
  }
});
