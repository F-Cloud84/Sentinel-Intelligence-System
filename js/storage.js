/**
 * LocalStorage management for user preferences and data
 */

const STORAGE_PREFIX = 'sentinel-';

const StorageKeys = {
  THEME: 'theme',
  NOTIFICATIONS_ENABLED: 'notifications-enabled',
  FILTER_STATE: 'filter-state',
  DASHBOARD_LAYOUT: 'dashboard-layout',
  LAST_SCAN: 'last-scan',
};

/**
 * Save data to localStorage
 * @param {string} key - Storage key
 * @param {any} value - Value to store
 */
function saveToStorage(key, value) {
  try {
    const prefixedKey = STORAGE_PREFIX + key;
    const serialized = JSON.stringify(value);
    localStorage.setItem(prefixedKey, serialized);
  } catch (e) {
    console.warn('Failed to save to localStorage:', e);
  }
}

/**
 * Load data from localStorage
 * @param {string} key - Storage key
 * @param {any} defaultValue - Default value if not found
 * @returns {any} Retrieved value or default
 */
function loadFromStorage(key, defaultValue) {
  try {
    const prefixedKey = STORAGE_PREFIX + key;
    const item = localStorage.getItem(prefixedKey);
    return item ? JSON.parse(item) : defaultValue;
  } catch (e) {
    console.warn('Failed to load from localStorage:', e);
    return defaultValue;
  }
}

/**
 * Clear specific key from localStorage
 * @param {string} key - Storage key
 */
function clearFromStorage(key) {
  try {
    const prefixedKey = STORAGE_PREFIX + key;
    localStorage.removeItem(prefixedKey);
  } catch (e) {
    console.warn('Failed to clear from localStorage:', e);
  }
}

/**
 * Clear all Sentinel data from localStorage
 */
function clearAllStorage() {
  try {
    const keys = Object.keys(localStorage);
    keys.forEach((key) => {
      if (key.startsWith(STORAGE_PREFIX)) {
        localStorage.removeItem(key);
      }
    });
  } catch (e) {
    console.warn('Failed to clear all storage:', e);
  }
}
