/**
 * Public data source: Have I Been Pwned breach catalogue.
 * Source: https://haveibeenpwned.com/api/v3/breaches (no API key needed for the list).
 * Attribution: Have I Been Pwned, by Troy Hunt. Shown with every response.
 *
 * This lists known breaches in general. It does NOT check any person's email
 * address, so it cannot tell anyone whether they were affected.
 */

export const BREACHES_URL = 'https://haveibeenpwned.com/api/v3/breaches';
export const ATTRIBUTION = 'Source: Have I Been Pwned (haveibeenpwned.com). Data used under its public API.';
const MAX_ITEMS = 50;

/** Remove HTML tags and collapse whitespace from upstream descriptions. */
export function stripHtml(text) {
  return String(text ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Normalise the upstream list into the shape the dashboard uses.
 * Keeps the upstream dates and adds our own fetch timestamp and attribution.
 * @param {unknown} raw - upstream JSON (array of breach objects)
 * @param {string} fetchedAt - ISO timestamp of when we fetched it
 */
export function normaliseBreaches(raw, fetchedAt) {
  if (!Array.isArray(raw)) throw new Error('unexpected upstream shape');
  const items = raw
    .filter((b) => b && typeof b.Name === 'string')
    .slice(0, MAX_ITEMS)
    .map((b) => ({
      name: stripHtml(b.Name).slice(0, 120),
      title: stripHtml(b.Title).slice(0, 120),
      domain: stripHtml(b.Domain).slice(0, 120),
      breachDate: typeof b.BreachDate === 'string' ? b.BreachDate : null,
      addedDate: typeof b.AddedDate === 'string' ? b.AddedDate : null,
      pwnCount: Number.isFinite(b.PwnCount) ? b.PwnCount : null,
      dataClasses: Array.isArray(b.DataClasses) ? b.DataClasses.map((c) => stripHtml(c).slice(0, 60)).slice(0, 20) : [],
      isVerified: b.IsVerified === true,
      description: stripHtml(b.Description).slice(0, 400),
    }));
  return {
    source: 'Have I Been Pwned',
    sourceUrl: BREACHES_URL,
    attribution: ATTRIBUTION,
    fetchedAt,
    count: items.length,
    items,
  };
}
