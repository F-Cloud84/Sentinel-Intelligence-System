/**
 * Command-center panels: exposure trend, AI analyst note and platform table.
 * All figures come from the demo data in data.js and are labelled as such.
 */

function buildTrendChart() {
  const el = document.getElementById('trend-chart');
  if (!el) return;
  const W = 600;
  const H = 200;
  const pad = { l: 36, r: 12, t: 16, b: 28 };
  const min = 50;
  const max = 100;
  const xStep = (W - pad.l - pad.r) / (REP_DATA.length - 1);
  const y = (v) => pad.t + (1 - (v - min) / (max - min)) * (H - pad.t - pad.b);
  const pts = REP_DATA.map((d, i) => [pad.l + i * xStep, y(d.score)]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L${pts[pts.length - 1][0]},${H - pad.b} L${pts[0][0]},${H - pad.b} Z`;
  const grid = [50, 60, 70, 80, 90, 100]
    .map(
      (v) => `
      <line x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(148,163,184,0.12)" />
      <text x="${pad.l - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#6f7f92">${v}</text>`
    )
    .join('');
  const labels = REP_DATA.map(
    (d, i) => `<text x="${pad.l + i * xStep}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#6f7f92">${escapeHtml(d.month)}</text>`
  ).join('');
  const dots = pts
    .map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#60a5fa" />`)
    .join('');
  el.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Demo exposure score by month, January to July">
      <defs>
        <linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stop-color="#2563eb" stop-opacity="0.35" />
          <stop offset="100%" stop-color="#2563eb" stop-opacity="0" />
        </linearGradient>
      </defs>
      ${grid}
      <path d="${area}" fill="url(#trend-fill)" />
      <path d="${line}" fill="none" stroke="#60a5fa" stroke-width="2.25" />
      ${dots}
      ${labels}
    </svg>`;
}

function buildAnalystNote() {
  const el = document.getElementById('analyst-note');
  if (!el || !RECS.length) return;
  const top = RECS[0];
  el.innerHTML = `
    <span class="analyst-tag">AI Analyst (demo)</span>
    <p>Highest priority: ${escapeHtml(top.t)}. Open the AI Analysis tab to ask about your own situation.</p>`;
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

window.addEventListener('DOMContentLoaded', () => {
  buildTrendChart();
  buildAnalystNote();
  buildPlatformTable();
});
