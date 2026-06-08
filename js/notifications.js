/**
 * Notification system for real-time alerts
 */

const NotificationType = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info',
};

/**
 * Show notification toast
 * @param {string} message - Notification message
 * @param {string} type - Notification type
 * @param {number} duration - Duration in ms (0 = no auto-close)
 */
function showNotification(message, type = NotificationType.INFO, duration = 3000) {
  const container = getNotificationContainer();
  const notification = createNotificationElement(message, type);
  container.appendChild(notification);

  // Trigger animation
  setTimeout(() => notification.classList.add('show'), 10);

  if (duration > 0) {
    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => notification.remove(), 300);
    }, duration);
  }

  return notification;
}

/**
 * Get or create notification container
 * @returns {HTMLElement} Notification container
 */
function getNotificationContainer() {
  let container = document.getElementById('notification-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'notification-container';
    container.setAttribute('aria-live', 'polite');
    container.setAttribute('aria-atomic', 'true');
    document.body.appendChild(container);
  }
  return container;
}

/**
 * Create notification element
 * @param {string} message - Notification message
 * @param {string} type - Notification type
 * @returns {HTMLElement} Notification element
 */
function createNotificationElement(message, type) {
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.setAttribute('role', 'alert');

  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ',
  };

  notification.innerHTML = `
    <span class="notification-icon">${icons[type] || icons.info}</span>
    <span class="notification-message">${message}</span>
    <button class="notification-close" aria-label="Close notification">×</button>
  `;

  notification.querySelector('.notification-close').addEventListener('click', () => {
    notification.classList.remove('show');
    setTimeout(() => notification.remove(), 300);
  });

  return notification;
}

/**
 * Show threat alert notification
 * @param {object} threat - Threat object
 */
function notifyThreat(threat) {
  const icon = threat.sev === 'critical' ? '🔴' : threat.sev === 'high' ? '🟠' : '🟡';
  const message = `${icon} ${threat.sev.toUpperCase()}: ${threat.title}`;
  const type = threat.sev === 'critical' ? NotificationType.ERROR : NotificationType.WARNING;
  showNotification(message, type, 5000);
}
