/**
 * Search and filter functionality
 */

let filteredThreats = [...THREATS];
let searchQuery = '';
let severityFilter = null;
let platformFilter = null;

/**
 * Initialize search and filter controls
 */
function initSearchFilter() {
  const searchInput = document.getElementById('threat-search');
  const severitySelect = document.getElementById('severity-filter');
  const platformSelect = document.getElementById('platform-filter');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.toLowerCase();
      applyFilters();
    });
  }

  if (severitySelect) {
    severitySelect.addEventListener('change', (e) => {
      severityFilter = e.target.value || null;
      applyFilters();
    });
  }

  if (platformSelect) {
    platformSelect.addEventListener('change', (e) => {
      platformFilter = e.target.value || null;
      applyFilters();
    });
  }
}

/**
 * Apply all active filters
 */
function applyFilters() {
  filteredThreats = THREATS.filter((threat) => {
    let matches = true;

    // Search query filter
    if (searchQuery) {
      const searchable = `${threat.title} ${threat.type} ${threat.platform}`.toLowerCase();
      matches = matches && searchable.includes(searchQuery);
    }

    // Severity filter
    if (severityFilter) {
      matches = matches && threat.sev === severityFilter;
    }

    // Platform filter
    if (platformFilter) {
      matches = matches && threat.platform === platformFilter;
    }

    return matches;
  });

  // Re-render threat list
  renderFilteredThreats();
  updateFilterStats();
}

/**
 * Render filtered threats
 */
function renderFilteredThreats() {
  const el = document.getElementById('threat-list');
  if (!el) return;

  if (filteredThreats.length === 0) {
    el.innerHTML = '<div style="padding: 20px; text-align: center; color: #64748b;">No threats match your filters.</div>';
    return;
  }

  el.innerHTML = filteredThreats
    .map((t) => {
      const s = SEV[t.sev];
      return `
      <div class="threat-card" style="background: #0c1220; border-left-color: ${s.color}" onclick="toggleThreat(${t.id})">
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
    })
    .join('');
}

/**
 * Update filter statistics
 */
function updateFilterStats() {
  const stats = document.getElementById('filter-stats');
  if (!stats) return;

  const total = THREATS.length;
  const showing = filteredThreats.length;
  const hidden = total - showing;

  if (hidden > 0) {
    stats.textContent = `Showing ${showing} of ${total} threats (${hidden} hidden)`;
    stats.style.display = 'block';
  } else {
    stats.style.display = 'none';
  }
}

/**
 * Clear all filters
 */
function clearFilters() {
  searchQuery = '';
  severityFilter = null;
  platformFilter = null;

  const searchInput = document.getElementById('threat-search');
  const severitySelect = document.getElementById('severity-filter');
  const platformSelect = document.getElementById('platform-filter');

  if (searchInput) searchInput.value = '';
  if (severitySelect) severitySelect.value = '';
  if (platformSelect) platformSelect.value = '';

  applyFilters();
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', initSearchFilter);
