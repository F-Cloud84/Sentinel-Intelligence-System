/**
 * Predictive threat modelling chart. Demo series only: actual vs model prediction.
 */
/* exported buildPredictive */


const PREDICTIVE_DEMO = {
  labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10', 'W11', 'W12'],
  actual: [52, 55, 58, 54, 61, 63, 60, 66, 70, 85, 79, 81],
  predicted: [50, 53, 56, 58, 59, 61, 62, 63, 64, 60, 66, 68],
  focus: 9,
  focusLabel: 'Nov 14, 2025',
};

function buildPredictive() {
  const el = document.getElementById('predictive-chart');
  if (!el) return;
  const d = PREDICTIVE_DEMO;
  const W = 600;
  const H = 240;
  const pad = { l: 34, r: 12, t: 14, b: 26 };
  const min = 40;
  const max = 100;
  const step = (W - pad.l - pad.r) / (d.labels.length - 1);
  const y = (v) => pad.t + (1 - (v - min) / (max - min)) * (H - pad.t - pad.b);
  const pts = (arr) => arr.map((v, i) => [pad.l + i * step, y(v)]);
  const path = (p) => p.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
  const act = pts(d.actual);
  const pred = pts(d.predicted);
  const area = `${path(act)} L${act[act.length - 1][0]},${H - pad.b} L${act[0][0]},${H - pad.b} Z`;
  const grid = [40, 60, 80, 100]
    .map(
      (v) => `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(148,163,184,0.12)"/>
      <text x="${pad.l - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#6f7f92">${v}</text>`
    )
    .join('');
  const labels = d.labels
    .map((l, i) => `<text x="${pad.l + i * step}" y="${H - 6}" text-anchor="middle" font-size="11" fill="#6f7f92">${escapeHtml(l)}</text>`)
    .join('');
  const f = act[d.focus];
  const dev = Math.round(((d.actual[d.focus] - d.predicted[d.focus]) / d.predicted[d.focus]) * 100);
  const tipX = Math.max(f[0] - 156, pad.l);
  el.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Demo actual versus predicted exposure by week">
      <defs>
        <linearGradient id="pred-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#22d3ee" stop-opacity="0"/>
        </linearGradient>
      </defs>
      ${grid}
      <path d="${area}" fill="url(#pred-fill)"/>
      <path d="${path(pred)}" fill="none" stroke="#a78bfa" stroke-width="1.8" stroke-dasharray="5 4"/>
      <path d="${path(act)}" fill="none" stroke="#22d3ee" stroke-width="2.2"/>
      <line x1="${f[0]}" x2="${f[0]}" y1="${pad.t}" y2="${H - pad.b}" stroke="rgba(148,163,184,0.3)" stroke-dasharray="3 3"/>
      <circle cx="${f[0]}" cy="${f[1]}" r="4" fill="#22d3ee"/>
      <g transform="translate(${tipX},${pad.t})">
        <rect width="140" height="72" rx="6" fill="#0b1118" stroke="rgba(148,163,184,0.25)"/>
        <text x="10" y="16" font-size="11" fill="#dbe2ea">${escapeHtml(d.focusLabel)}</text>
        <text x="10" y="34" font-size="11" fill="#22d3ee">● Actual  ${d.actual[d.focus]}</text>
        <text x="10" y="50" font-size="11" fill="#a78bfa">● Predicted  ${d.predicted[d.focus]}</text>
        <text x="10" y="66" font-size="11" fill="#f87171">Deviation  +${dev}%</text>
      </g>
      ${labels}
    </svg>`;
}
