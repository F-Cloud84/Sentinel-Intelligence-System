/**
 * Threats tab rendering and interactions
 */

/**
 * Build threat metrics
 */
function buildThreatMetrics() {
  const el = document.getElementById('threats-metrics');
  el.innerHTML = THREAT_METRICS.map((m) => createMetricCard(m)).join('');
}

// One delegated listener for all threat cards, so no inline handler is needed.
document.getElementById('threat-list').addEventListener('click', (event) => {
  const card = event.target.closest('[data-threat]');
  if (card) toggleThreat(Number(card.dataset.threat));
});

/**
 * Build threat cards
 */
function buildThreats() {
  const el = document.getElementById('threat-list');
  el.innerHTML = THREATS.map((t) => {
    const s = SEV[t.sev];
    return `
      <div class="threat-card" style="background: #0c1220; border-left-color: ${s.color}" data-threat="${t.id}">
        <div class="threat-header">
          ${sevBadge(t.sev)}
          <div style="flex: 1">
            <div class="threat-title">${t.title}</div>
            <div class="threat-meta">${t.type} · ${t.platform} · ${t.date}</div>
          </div>
          <span class="threat-toggle" id="arrow-${t.id}">▼</span>
        </div>
        <div class="threat-detail" id="detail-${t.id}">
          ${t.detail}
          <div class="threat-actions">
            <button class="threat-action-btn">Mark Resolved</button>
            <button class="threat-action-btn">Create Report</button>
            <button class="threat-action-btn">Get AI Advice</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Toggle threat detail visibility
 * @param {number} id - Threat ID
 */
function toggleThreat(id) {
  const detail = document.getElementById('detail-' + id);
  const arrow = document.getElementById('arrow-' + id);
  const card = detail.closest('.threat-card');
  const open = detail.style.display === 'block';

  detail.style.display = open ? 'none' : 'block';
  arrow.textContent = open ? '▼' : '▲';
  card.style.background = open ? '#0c1220' : '#121b30';
}

// Initialize on load
window.addEventListener('DOMContentLoaded', () => {
  buildThreatMetrics();
  buildThreats();
});