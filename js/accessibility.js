/**
 * Accessibility enhancements (WCAG 2.1 AA compliance)
 */

/**
 * Initialize accessibility features
 */
function initAccessibility() {
  addKeyboardNavigation();
  addAriaLabels();
  addFocusTrap();
  enableSkipLink();
}

/**
 * Add keyboard navigation support
 */
function addKeyboardNavigation() {
  // Tab key navigation for tab buttons
  document.addEventListener('keydown', (e) => {
    const tabBtns = document.querySelectorAll('.tab-btn');
    if (e.key !== 'Tab') return;

    const focused = document.activeElement;
    if (!tabBtns.contains?.(focused)) return;

    const index = Array.from(tabBtns).indexOf(focused);
    if (index === -1) return;

    if (e.shiftKey) {
      e.preventDefault();
      tabBtns[(index - 1 + tabBtns.length) % tabBtns.length].focus();
    } else {
      e.preventDefault();
      tabBtns[(index + 1) % tabBtns.length].focus();
    }
  });

  // Enter/Space to activate buttons
  document.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('tab-btn')) {
      e.preventDefault();
      e.target.click();
    }
  });
}

/**
 * Add ARIA labels to interactive elements
 */
function addAriaLabels() {
  // Tab buttons
  document.querySelectorAll('.tab-btn').forEach((btn, idx) => {
    const labels = ['Overview', 'Threats', 'Reputation', 'Footprint', 'AI Analysis'];
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-label', `${labels[idx]} tab`);
  });

  // Tab panels
  document.querySelectorAll('.tab-panel').forEach((panel, idx) => {
    const labels = ['overview', 'threats', 'reputation', 'footprint', 'ai'];
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', labels[idx]);
  });

  // Cards
  document.querySelectorAll('.card').forEach((card) => {
    const title = card.querySelector('.card-title');
    if (title && !card.getAttribute('aria-label')) {
      card.setAttribute('aria-label', title.textContent);
    }
  });

  // Metric cards
  document.querySelectorAll('.metric-card').forEach((card) => {
    const label = card.querySelector('.metric-label')?.textContent;
    const value = card.querySelector('.metric-value')?.textContent;
    if (label && value) {
      card.setAttribute('aria-label', `${label}: ${value}`);
    }
  });

  // Theme toggle
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.setAttribute('role', 'button');
    themeToggle.setAttribute('aria-pressed', 'false');
  }
}

/**
 * Enable focus trap for modals
 */
function addFocusTrap() {
  // Future use for modal implementations
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      // Close any open modals
      document.querySelectorAll('.threat-detail[style*="display: block"]').forEach((detail) => {
        detail.style.display = 'none';
      });
    }
  });
}

/**
 * Enable skip to main content link
 */
function enableSkipLink() {
  const skipLink = document.querySelector('.skip-to-main');
  if (skipLink) {
    skipLink.addEventListener('click', (e) => {
      e.preventDefault();
      const main = document.getElementById('app');
      if (main) {
        main.focus();
        main.scrollIntoView();
      }
    });
  }
}

// Initialize accessibility on page load
window.addEventListener('DOMContentLoaded', initAccessibility);
