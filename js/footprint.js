/**
 * Footprint tab rendering
 */

/**
 * Build footprint metrics
 */
function buildFootprintMetrics() {
  const el = document.getElementById('footprint-metrics');
  el.innerHTML = FOOTPRINT_METRICS.map((m) => createMetricCard(m)).join('');
}

/**
 * Build platform presence cards
 */
function buildPlatforms() {
  const el = document.getElementById('platform-list');
  el.innerHTML = PLATFORMS.map(
    (p) => `
    <div class="platform-row">
      <div class="platform-icon" style="background: ${p.color}18; border: 1px solid ${p.color}35; color: ${p.color}">${p.icon}</div>
      <div style="flex: 1; min-width: 0">
        <div class="platform-name">${p.name}</div>
        <div class="platform-status" style="color: ${p.color}">${p.status}</div>
      </div>
      <div class="platform-right">
        <div class="platform-followers">${p.followers}</div>
        ${sevBadge(p.risk)}
      </div>
    </div>
  `
  ).join('');
}

/**
 * Build image intelligence cards
 */
function buildImgIntel() {
  const el = document.getElementById('img-intel');
  el.innerHTML = IMG_INTEL.map((im) => {
    const s = SEV[im.sev];
    return `
      <div class="img-intel-card" style="border: 1px solid ${s.color}40">
        <div style="font-size: 12px; color: #e2e8f0; font-weight: 500; margin-bottom: 4px">${im.site}</div>
        <div class="img-count" style="color: ${s.color}">${im.count}</div>
        <div style="font-size: 10px; color: #64748b; margin-top: 2px">${im.note}</div>
      </div>
    `;
  }).join('');
}

// Initialize on load
window.addEventListener('DOMContentLoaded', () => {
  buildFootprintMetrics();
  buildPlatforms();
  buildImgIntel();
});