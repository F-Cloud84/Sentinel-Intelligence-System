/**
 * GET /api/breaches
 * Returns the public breach catalogue with source, attribution and timestamps.
 * Results are cached in memory for one hour to limit upstream calls.
 */
import { BREACHES_URL, normaliseBreaches } from '../lib/breaches.js';

const TTL_MS = 60 * 60 * 1000;
let cache = null;

/**
 * @param {{ fetchImpl?: typeof fetch, now?: () => Date, useCache?: boolean }} options
 */
export async function getBreaches({ fetchImpl = fetch, now = () => new Date(), useCache = true } = {}) {
  const current = now().getTime();
  if (useCache && cache && current - cache.at < TTL_MS) return cache.value;

  const res = await fetchImpl(BREACHES_URL, {
    headers: { 'user-agent': 'sentinel-demo (educational dashboard)' },
  });
  if (!res.ok) throw Object.assign(new Error('upstream error'), { status: 502 });
  const fetchedAt = now().toISOString();
  const value = normaliseBreaches(await res.json(), fetchedAt);
  cache = { at: current, value };
  return value;
}

/** Test helper: clear the in-memory cache. */
export function resetCache() {
  cache = null;
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'method not allowed' });
  }
  try {
    const data = await getBreaches();
    res.setHeader('Cache-Control', 's-maxage=3600');
    return res.status(200).json(data);
  } catch (err) {
    return res.status(err.status || 502).json({ error: 'breach data unavailable' });
  }
}
