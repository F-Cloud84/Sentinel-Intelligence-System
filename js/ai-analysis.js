/**
 * AI Analysis tab.
 * Sends the user's text to our own server (/api/analyze). The server holds the
 * API key and calls the AI service. All output is escaped before display.
 */

const aiInput = document.getElementById('ai-input');
const runBtn = document.getElementById('run-btn');

const consentBox = document.getElementById('ai-consent');

/** The button is only ready when there is text and the user has agreed to it being sent. */
function canRun() {
  return aiInput.value.trim().length > 0 && consentBox.checked;
}

function updateRunState() {
  runBtn.className = canRun() ? 'ready' : 'disabled';
}

aiInput.addEventListener('input', updateRunState);
consentBox.addEventListener('change', updateRunState);

/** Build example buttons. Examples are fixed strings in data.js, but are still escaped. */
function buildAIExamples() {
  const el = document.getElementById('ai-examples');
  el.innerHTML = AI_EXAMPLES.map(
    (_, i) => `<button class="example-btn" data-example="${i}">Example ${i + 1}</button>`
  ).join('');
  el.querySelectorAll('[data-example]').forEach((btn) =>
    btn.addEventListener('click', () => setExample(Number(btn.dataset.example)))
  );
}

/** @param {number} i */
function setExample(i) {
  aiInput.value = AI_EXAMPLES[i];
  updateRunState();
}

/** Run the analysis through the server endpoint. */
async function runAnalysis() {
  if (!canRun()) return;
  const q = aiInput.value.trim();

  const loading = document.getElementById('ai-loading');
  const errEl = document.getElementById('ai-error');
  const resultEl = document.getElementById('ai-result');

  loading.style.display = 'block';
  errEl.style.display = 'none';
  resultEl.style.display = 'none';
  resultEl.innerHTML = '';
  runBtn.textContent = 'Analysing...';
  runBtn.className = 'disabled';

  try {
    const res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input: q, consent: consentBox.checked }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'analysis failed');
    renderAIResult(data);
    showRemovalNote(data.removed);
  } catch (e) {
    errEl.textContent = `Analysis failed: ${e.message}`;
    errEl.style.display = 'block';
  } finally {
    loading.style.display = 'none';
    runBtn.textContent = 'Run AI Analysis →';
    updateRunState();
  }
}

/** Tell the user what was taken out before the text was sent. */
function showRemovalNote(removed) {
  if (!removed || removed.total === 0) return;
  const note = document.createElement('div');
  note.className = 'redaction-note';
  note.textContent = `Removed before sending: ${removed.email} email address(es), ${removed.phone} phone number(s), ${removed.number} long number(s).`;
  document.getElementById('ai-result').prepend(note);
}

const PRIORITY_COLOURS = { immediate: '#f87171', soon: '#fbbf24', eventually: '#34d399' };

/**
 * Render an analysis result. Every value is escaped; numbers are clamped.
 * @param {object} r - validated result from the server
 */
function renderAIResult(r) {
  const resultEl = document.getElementById('ai-result');
  const level = SEV[r.riskLevel] ? r.riskLevel : 'info';
  const s = SEV[level];
  const score = Math.min(100, Math.max(0, Math.round(Number(r.riskScore) || 0)));

  const exposure = (r.exposureCategories || [])
    .map((c) => `<span class="ai-tag">${escapeHtml(c)}</span>`)
    .join('');

  const threats = (r.threats || [])
    .map(
      (t) => `<div class="ai-threat-row">
        ${sevBadge(t.severity)}
        <div><div class="ai-threat-type">${escapeHtml(t.type)}</div><div class="ai-threat-desc">${escapeHtml(t.description)}</div></div>
      </div>`
    )
    .join('');

  const recs = (r.recommendations || [])
    .map((rec) => {
      const colour = PRIORITY_COLOURS[rec.priority] || '#94a3b8';
      return `<div class="ai-rec-row">
        <span class="ai-rec-priority" style="background: ${colour}18; border: 1px solid ${colour}40; color: ${colour}">${escapeHtml(rec.priority)}</span>
        <div><div class="ai-rec-action">${escapeHtml(rec.action)}</div><div class="ai-rec-desc">${escapeHtml(rec.description)}</div></div>
      </div>`;
    })
    .join('');

  resultEl.innerHTML = `
    <div class="metrics-grid metrics-2">
      <div class="metric-card" style="border-top: 2px solid ${s.color}">
        <div class="metric-label">Risk Level</div>
        <div class="metric-value" style="color: ${s.color}">${escapeHtml(level.toUpperCase())}</div>
        <div class="metric-sub">Score: ${score}/100</div>
        <div class="scan-bar-bg" style="margin-top: 8px"><div class="scan-bar-fill" style="width: ${score}%; background: ${s.color}"></div></div>
      </div>
      <div class="card" style="padding: 14px">
        <div class="card-title" style="margin-bottom: 8px">Exposure Areas</div>
        <div style="display: flex; flex-wrap: wrap; gap: 6px">${exposure}</div>
      </div>
    </div>
    <div class="card">
      <div class="card-title">Executive Summary</div>
      <div style="font-size: 13px; color: #94a3b8; line-height: 1.7">${escapeHtml(r.summary)}</div>
    </div>
    ${threats ? `<div class="card"><div class="card-title">Identified Threats</div>${threats}</div>` : ''}
    ${recs ? `<div class="card"><div class="card-title">Recommendations</div>${recs}</div>` : ''}
    <div class="card" style="font-size: 11px; color: #64748b; line-height: 1.6">
      AI-generated analysis, based only on the text you entered. It was not checked against any account, breach record or live scan, and it is not a verified security assessment.
      ${r.meta ? `<br>Model: ${escapeHtml(r.meta.model)} · Generated: ${escapeHtml(r.meta.generatedAt)}` : ''}
    </div>
  `;
  resultEl.style.display = 'flex';
}

window.addEventListener('DOMContentLoaded', buildAIExamples);
runBtn.addEventListener('click', runAnalysis);
