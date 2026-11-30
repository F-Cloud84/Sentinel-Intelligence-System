/**
 * Command-center panels: exposure trend, AI analyst note and platform table.
 * All figures come from the demo data in data.js and are labelled as such.
 */

function buildAnalystNote() {
  const el = document.getElementById('analyst-note');
  if (!el || !RECS.length) return;
  const top = RECS[0];
  el.innerHTML = `
    <span class="analyst-tag">AI Analyst (demo)</span>
    <p>Exposure ran about 41% above the model's prediction after the Pastebin breach. Highest priority: ${escapeHtml(top.t)}.</p>`;
}

function buildPlatformTable() {
  const el = document.getElementById('platform-table');
  if (!el) return;
  const rows = PLATFORMS.map(
    (p) => `
      <tr>
        <td><span class="pt-icon" style="color:${p.color};border-color:${p.color}55">${escapeHtml(p.icon)}</span>${escapeHtml(p.name)}</td>
        <td class="pt-muted">${escapeHtml(p.status)}</td>
        <td class="pt-muted pt-num">${escapeHtml(p.followers)}</td>
        <td>${sevBadge(p.risk)}</td>
      </tr>`
  ).join('');
  el.innerHTML = `
    <table class="platform-table">
      <thead><tr><th>Platform</th><th>Status</th><th>Followers</th><th>Risk</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
}


/**
 * Protection gauge. Demo values only: a score derived from the demo exposure
 * score (100 minus 67), with illustrative sub-scores.
 */
const PROTECTION_DEMO = {
  score: 33,
  items: [
    { label: 'Passwords reused', val: 41 },
    { label: 'Recovery details current', val: 68 },
    { label: 'Public profile fields', val: 52 },
  ],
};

function buildGauge() {
  const el = document.getElementById('protection-gauge');
  if (!el) return;
  const r = 70;
  const c = Math.PI * r;
  const frac = PROTECTION_DEMO.score / 100;
  const items = PROTECTION_DEMO.items
    .map(
      (i) => `
      <div class="gauge-item">
        <div class="gauge-val">${i.val}%</div>
        <div class="gauge-label">${escapeHtml(i.label)}</div>
      </div>`
    )
    .join('');
  el.innerHTML = `
    <div class="gauge-items">${items}</div>
    <svg viewBox="0 0 200 120" width="100%" role="img" aria-label="Demo protection score ${PROTECTION_DEMO.score} out of 100">
      <path d="M 30 100 A ${r} ${r} 0 0 1 170 100" fill="none" stroke="rgba(148,163,184,0.14)" stroke-width="14" stroke-linecap="round" />
      <path d="M 30 100 A ${r} ${r} 0 0 1 170 100" fill="none" stroke="#2563eb" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(c * frac).toFixed(1)} ${c.toFixed(1)}" />
      <text x="100" y="92" text-anchor="middle" font-size="26" font-weight="600" fill="#dbe2ea">${PROTECTION_DEMO.score}%</text>
      <text x="100" y="110" text-anchor="middle" font-size="10" fill="#8b9bb0">Overall protection score</text>
    </svg>`;
}

window.addEventListener('DOMContentLoaded', () => {
  buildGauge();
  buildPredictive();
  buildTopography();
  buildAnalystNote();
  buildPlatformTable();
});
