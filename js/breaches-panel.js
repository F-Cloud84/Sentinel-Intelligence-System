/**
 * Public breach catalogue panel.
 * Loads /api/breaches and shows the source, attribution and fetch time.
 * This is general public information, not a check of any person.
 */

/** Load the catalogue and render it. Every value is escaped. */
async function loadBreachCatalogue() {
  const status = document.getElementById('breach-status');
  const list = document.getElementById('breach-list');
  try {
    const res = await fetch('/api/breaches');
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'unavailable');

    const staleNote = data.stale
      ? '<br><span style="color: #fbbf24">The live source is unavailable right now, so this is the last copy we saved.</span>'
      : '';
    status.innerHTML = `${escapeHtml(data.attribution)}<br>Fetched: ${escapeHtml(data.fetchedAt)} · ${escapeHtml(String(data.count))} breaches listed${staleNote}`;
    list.innerHTML = data.items
      .slice(0, 10)
      .map(
        (b) => `<div class="ai-threat-row">
          <div>
            <div class="ai-threat-type">${escapeHtml(b.title || b.name)}</div>
            <div class="ai-threat-desc">Breach date: ${escapeHtml(b.breachDate || 'unknown')} · Data: ${escapeHtml((b.dataClasses || []).join(', ') || 'unknown')}</div>
          </div>
        </div>`
      )
      .join('');
  } catch (e) {
    status.textContent = `Breach catalogue unavailable (${e.message}).`;
  }
}

window.addEventListener('DOMContentLoaded', loadBreachCatalogue);
