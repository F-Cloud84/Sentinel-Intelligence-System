/**
 * Live alert ticker functionality
 */

let alertIdx = 0;
const ticker = document.getElementById('alert-ticker');

/**
 * Cycle to next alert
 */
function cycleTicker() {
  ticker.classList.add('hidden');
  setTimeout(() => {
    alertIdx = (alertIdx + 1) % LIVE_ALERTS.length;
    ticker.textContent = LIVE_ALERTS[alertIdx];
    ticker.classList.remove('hidden');
  }, 400);
}

// Initialize ticker
ticker.textContent = LIVE_ALERTS[0];
setInterval(cycleTicker, 5000);