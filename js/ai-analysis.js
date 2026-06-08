/**
 * AI Analysis tab functionality
 */

const aiInput = document.getElementById('ai-input');
const runBtn = document.getElementById('run-btn');

/**
 * Input listener to enable/disable run button
 */
aiInput.addEventListener('input', () => {
  const hasText = aiInput.value.trim().length > 0;
  runBtn.className = hasText ? 'ready' : 'disabled';
});

/**
 * Build and render AI examples
 */
function buildAIExamples() {
  const el = document.getElementById('ai-examples');
  el.innerHTML = AI_EXAMPLES.map(
    (ex, i) => `<button class="example-btn" onclick="setExample(${i})">Example ${i + 1}</button>`
  ).join('');
}

/**
 * Set example input
 * @param {number} i - Example index
 */
function setExample(i) {
  aiInput.value = AI_EXAMPLES[i];
  runBtn.className = 'ready';
}

/**
 * Run AI analysis
 */
async function runAnalysis() {
  if (runBtn.className === 'disabled') return;

  const q = aiInput.value.trim();
  if (!q) return;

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
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [
          {
            role: 'user',
            content: `You are Sentinel AI, a digital identity and privacy intelligence analyst. A user has described their digital presence or a privacy concern below.

Perform a structured security and privacy risk assessment. Return ONLY valid JSON — no markdown fences, no explanation, just the raw object.

User input: "${q}"

Return this exact schema:
{
  "riskLevel": "low"|"medium"|"high"|"critical",
  "riskScore": <integer 0-100>,
  "summary": "<2-3 sentence executive summary>",
  "threats": [
    { "type": "<threat category>", "description": "<1 sentence>", "severity": "low"|"medium"|"high"|"critical" }
  ],
  "recommendations": [
    { "action": "<action title>", "priority": "immediate"|"soon"|"eventually", "description": "<1 sentence why>" }
  ],
  "exposureCategories": ["<category1>", "<category2>"]
}`,
          },
        ],
      }),
    });

    const data = await res.json();
    const text = (data.content || []).map((b) => b.text || '').join('');
    const clean = text.replace(/```json|```/g, '').trim();
    const result = JSON.parse(clean);
    renderAIResult(result);
  } catch (e) {
    errEl.textContent = 'Analysis failed. Please check your input and try again.';
    errEl.style.display = 'block';
  } finally {
    loading.style.display = 'none';
    runBtn.textContent = 'Run AI Analysis →';
    runBtn.className = aiInput.value.trim() ? 'ready' : 'disabled';
  }
}

/**
 * Render AI analysis result
 * @param {object} r - Result data
 */
function renderAIResult(r) {
  const resultEl = document.getElementById('ai-result');
  const s = SEV[r.riskLevel] || SEV.info;
  const pc = (p) => (p === 'immediate' ? '#f87171' : p === 'soon' ? '#fbbf24' : '#34d399');

  resultEl.innerHTML = `
    <div class="metrics-grid metrics-2">
      <div class="metric-card" style="border-top: 2px solid ${s.color}">
        <div class="metric-label">Risk Level</div>
        <div class="metric-value" style="color: ${s.color}">${r.riskLevel.toUpperCase()}</div>
        <div class="metric-sub">Score: ${r.riskScore}/100</div>
        <div class="scan-bar-bg" style="margin-top: 8px"><div class="scan-bar-fill" style="width: ${r.riskScore}%; background: ${s.color}"></div></div>
      </div>
      <div class="card" style="padding: 14px">
        <div class="card-title" style="margin-bottom: 8px">Exposure Areas</div>
        <div style="display: flex; flex-wrap: wrap; gap: 6px">${(r.exposureCategories || [])
          .map((c) => `<span class="ai-tag">${c}</span>`)
          .join('')}</div>
      </div>
    </div>
    <div class="card">
      <div class="card-title">Executive Summary</div>
      <div style="font-size: 13px; color: #94a3b8; line-height: 1.7">${r.summary}</div>
    </div>
    ${r.threats && r.threats.length
      ? `<div class="card">
      <div class="card-title">Identified Threats</div>
      ${r.threats
        .map(
          (t) => `<div class="ai-threat-row">
        ${sevBadge(t.severity)}
        <div><div class="ai-threat-type">${t.type}</div><div class="ai-threat-desc">${t.description}</div></div>
      </div>`
        )
        .join('')}
    </div>`
      : ''}
    ${r.recommendations && r.recommendations.length
      ? `<div class="card">
      <div class="card-title">Recommendations</div>
      ${r.recommendations
        .map(
          (rec) => `<div class="ai-rec-row">
        <span class="ai-rec-priority" style="background: ${pc(rec.priority)}18; border: 1px solid ${pc(
            rec.priority
          )}40; color: ${pc(rec.priority)}">${rec.priority}</span>
        <div><div class="ai-rec-action">${rec.action}</div><div class="ai-rec-desc">${rec.description}</div></div>
      </div>`
        )
        .join('')}
    </div>`
      : ''}
  `;
  resultEl.style.display = 'flex';
}

// Initialize on load
window.addEventListener('DOMContentLoaded', () => {
  buildAIExamples();
});