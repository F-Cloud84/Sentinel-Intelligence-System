/**
 * Overview tab rendering
 */

/**
 * Build overview metrics
 */
function buildOverviewMetrics() {
  const el = document.getElementById('overview-metrics');
  el.innerHTML = OVERVIEW_METRICS.map((m) => createMetricCard(m)).join('');
}

/**
 * Build timeline
 */
function buildTimeline() {
  const el = document.getElementById('timeline-list');
  el.innerHTML = TIMELINE.map((e) => {
    const s = SEV[e.type] || SEV.info;
    return `
      <div class="timeline-row">
        <div class="timeline-dot" style="background: ${s.color}; box-shadow: 0 0 6px ${s.color}"></div>
        <div style="flex: 1">
          <div class="timeline-msg">${e.msg}</div>
          <div class="timeline-time">${e.time}</div>
        </div>
        ${sevBadge(e.type)}
      </div>
    `;
  }).join('');
}

/**
 * Build recommendations
 */
function buildRecs() {
  const el = document.getElementById('rec-list');
  el.innerHTML = RECS.map(
    (r) => `
    <div class="rec-row">
      <span class="rec-priority" style="background: ${r.c}18; border: 1px solid ${r.c}40; color: ${r.c}">${r.p}</span>
      <span class="rec-text">${r.t}</span>
    </div>
  `
  ).join('');
}

/**
 * Build scan bars
 */
function buildScanBars() {
  const el = document.getElementById('scan-bars');
  el.innerHTML = SCAN_BARS.map(
    (b) => `
    <div class="scan-bar-wrap">
      <div class="scan-bar-header">
        <span class="scan-bar-label">${b.label}</span>
        <span class="scan-bar-val" style="color: ${b.color}">${b.val}</span>
      </div>
      <div class="scan-bar-bg"><div class="scan-bar-fill" style="width: ${b.pct}%; background: ${b.color}"></div></div>
    </div>
  `
  ).join('');
}

// Initialize on load
window.addEventListener('DOMContentLoaded', () => {
  buildOverviewMetrics();
  buildGraph();
  buildTimeline();
  buildRecs();
  buildScanBars();
});