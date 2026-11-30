/**
 * Tab switching functionality
 */

/**
 * Switch to a specific tab
 * @param {string} id - Tab ID (overview, threats, reputation, footprint, ai)
 */
function switchTab(id) {
  // Hide all panels
  document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));

  // Show active panel
  document.getElementById('panel-' + id).classList.add('active');

  // Highlight active button
  const btns = document.querySelectorAll('.tab-btn');
  const labels = { overview: 0, threats: 1, reputation: 2, footprint: 3, ai: 4, risk: 5 };
  btns[labels[id]].classList.add('active');

  // Special case: draw reputation chart when tab opens
  if (id === 'reputation') {
    setTimeout(drawRepChart, 50);
  }
}

// Tab buttons carry data-tab instead of inline handlers, so the page can run under a strict CSP.
document.querySelectorAll('[data-tab]').forEach((btn) =>
  btn.addEventListener('click', () => switchTab(btn.dataset.tab))
);

// Redraw charts on window resize
window.addEventListener('resize', () => {
  const active = document.querySelector('#panel-reputation.active');
  if (active) drawRepChart();
});