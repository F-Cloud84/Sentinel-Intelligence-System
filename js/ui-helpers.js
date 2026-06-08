/**
 * UI helper functions
 */

/**
 * Create severity badge HTML
 * @param {string} sev - Severity level (critical, high, medium, low, scan, info)
 * @returns {string} HTML severity badge
 */
function sevBadge(sev) {
  const s = SEV[sev] || SEV.info;
  return `<span class="sev sev-${sev}">${s.label}</span>`;
}

/**
 * Create metric card HTML
 * @param {object} metric - Metric data
 * @returns {string} HTML metric card
 */
function createMetricCard(metric) {
  const { label, value, sub, color } = metric;
  return `
    <div class="metric-card" style="border-top: 2px solid ${color}">
      <div class="metric-label">${label}</div>
      <div class="metric-value" style="color: ${color}">${value}</div>
      <div class="metric-sub">${sub}</div>
    </div>
  `;
}

/**
 * Create graph legend HTML
 * @returns {string} HTML legend
 */
function createGraphLegend() {
  const legends = [
    { color: '#34d399', label: 'Low' },
    { color: '#fbbf24', label: 'Medium' },
    { color: '#fb923c', label: 'High' },
    { color: '#f87171', label: 'Critical' },
  ];
  return legends
    .map(
      (l) => `
    <div style="display: flex; align-items: center; gap: 4px">
      <div class="legend-dot" style="background: ${l.color}"></div>
      <span class="legend-label">${l.label}</span>
    </div>
  `
    )
    .join('');
}