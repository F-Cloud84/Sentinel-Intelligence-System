/**
 * Reputation tab rendering and chart
 */
/* exported drawRepChart */


/**
 * Build reputation metrics
 */
function buildReputationMetrics() {
  const el = document.getElementById('reputation-metrics');
  el.innerHTML = REPUTATION_METRICS.map((m) => createMetricCard(m)).join('');
}

/**
 * Build reputation platform cards
 */
function buildRepPlatforms() {
  const el = document.getElementById('rep-platforms');
  el.innerHTML = REP_PLATFORMS.map(
    (p) => `
    <div class="rep-platform">
      <div class="rep-icon" style="background: ${p.color}18; border: 1px solid ${p.color}40; color: ${p.color}">${p.score}</div>
      <div style="flex: 1">
        <div class="rep-name">${p.name}</div>
        <div class="rep-tone" style="color: ${p.color}">${p.tone}</div>
        <div class="rep-bar-bg"><div style="height: 3px; width: ${p.score}%; background: ${p.color}; border-radius: 2px; opacity: 0.7"></div></div>
      </div>
    </div>
  `
  ).join('');
}

/**
 * Draw reputation chart on canvas
 */
function drawRepChart() {
  const canvas = document.getElementById('rep-canvas');
  const dpr = window.devicePixelRatio || 1;
  const W = canvas.offsetWidth || 700;
  const H = 180;

  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';

  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const pad = { l: 30, r: 10, t: 10, b: 28 };
  const iW = W - pad.l - pad.r;
  const iH = H - pad.t - pad.b;

  const scores = REP_DATA.map((d) => d.score);
  const mentions = REP_DATA.map((d) => d.mentions);
  const months = REP_DATA.map((d) => d.month);
  const n = REP_DATA.length;

  function xOf(i) {
    return pad.l + i * (iW / (n - 1));
  }
  function yOf(v, mn, mx) {
    return pad.t + iH - ((v - mn) / (mx - mn)) * iH;
  }

  const sMin = 60,
    sMax = 90,
    mMin = 0,
    mMax = 35;

  // Grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  [0, 0.25, 0.5, 0.75, 1].forEach((f) => {
    const y = pad.t + iH * f;
    ctx.beginPath();
    ctx.moveTo(pad.l, y);
    ctx.lineTo(pad.l + iW, y);
    ctx.stroke();
  });

  function drawArea(vals, mn, mx, strokeColor, fillTop, fillBot) {
    ctx.beginPath();
    vals.forEach((v, i) => {
      const x = xOf(i);
      const y = yOf(v, mn, mx);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    const pts = vals.map((v, i) => ({
      x: xOf(i),
      y: yOf(v, mn, mx),
    }));
    ctx.beginPath();
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.lineTo(xOf(n - 1), pad.t + iH);
    ctx.lineTo(xOf(0), pad.t + iH);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + iH);
    grad.addColorStop(0, fillTop);
    grad.addColorStop(1, fillBot);
    ctx.fillStyle = grad;
    ctx.fill();
  }

  drawArea(scores, sMin, sMax, '#34d399', 'rgba(52,211,153,0.25)', 'rgba(52,211,153,0)');
  drawArea(mentions, mMin, mMax, '#38bdf8', 'rgba(56,189,248,0.18)', 'rgba(56,189,248,0)');

  // X labels
  ctx.fillStyle = '#4b6080';
  ctx.font = "10px 'JetBrains Mono',monospace";
  ctx.textAlign = 'center';
  months.forEach((m, i) => ctx.fillText(m, xOf(i), H - 6));

  // Y labels
  ctx.textAlign = 'right';
  [60, 70, 80, 90].forEach((v) => ctx.fillText(v, pad.l - 4, yOf(v, sMin, sMax) + 4));
}

// Initialize on load
window.addEventListener('DOMContentLoaded', () => {
  buildReputationMetrics();
  buildRepPlatforms();
});