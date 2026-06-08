/**
 * Theme management (Light/Dark mode)
 */

const THEME_KEY = 'sentinel-theme';
const LIGHT_THEME = 'light';
const DARK_THEME = 'dark';

/**
 * Initialize theme from localStorage or system preference
 */
function initTheme() {
  let theme = localStorage.getItem(THEME_KEY);

  if (!theme) {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    theme = prefersDark ? DARK_THEME : LIGHT_THEME;
  }

  applyTheme(theme);
}

/**
 * Apply theme to document
 * @param {string} theme - Theme to apply (light or dark)
 */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_KEY, theme);
  updateThemeToggle(theme);
}

/**
 * Toggle between light and dark themes
 */
function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || DARK_THEME;
  const next = current === DARK_THEME ? LIGHT_THEME : DARK_THEME;
  applyTheme(next);
}

/**
 * Update theme toggle button
 * @param {string} theme - Current theme
 */
function updateThemeToggle(theme) {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  btn.setAttribute('aria-label', `Switch to ${theme === DARK_THEME ? 'light' : 'dark'} mode`);
  btn.setAttribute('aria-pressed', theme === LIGHT_THEME);
}

// Initialize theme on page load
window.addEventListener('DOMContentLoaded', initTheme);