/**
 * Cost guard for /api/analyze. Each AI call costs money, so we limit:
 *   - per visitor (by IP): PER_IP_LIMIT calls per PER_IP_WINDOW_S seconds
 *   - overall: GLOBAL_LIMIT calls per day across all visitors
 *
 * Storage is Upstash Redis over its REST API, using the UPSTASH_REDIS_REST_URL
 * and UPSTASH_REDIS_REST_TOKEN environment variables. If those are not set, the
 * limiter is off (local development). If Redis is set but fails, we refuse the
 * request, because the alternative is unlimited spend.
 */

export const PER_IP_LIMIT = 10;
export const PER_IP_WINDOW_S = 600;
export const GLOBAL_LIMIT = 300;
const DAY_S = 86400;

/**
 * Best-effort client IP. On Vercel the first entry of x-forwarded-for is the client.
 * @param {{ headers?: Record<string, string | string[] | undefined> }} req
 * @returns {string}
 */
export function clientIp(req) {
  const fwd = req?.headers?.['x-forwarded-for'];
  const first = String(Array.isArray(fwd) ? fwd[0] : fwd || '').split(',')[0].trim();
  return first || 'unknown';
}

/**
 * Increment counters and report whether this call is within limits.
 * @param {{ ip: string, env?: Record<string, string | undefined>, fetchImpl?: typeof fetch, now?: () => Date }} options
 * @returns {Promise<{ allowed: boolean, reason?: string, configured: boolean }>}
 */
export async function checkRateLimit({ ip, env = process.env, fetchImpl = fetch, now = () => new Date() }) {
  const url = env.UPSTASH_REDIS_REST_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return { allowed: true, configured: false };

  const day = now().toISOString().slice(0, 10);
  const ipKey = `analyze:ip:${ip}`;
  const dayKey = `analyze:day:${day}`;

  let res;
  try {
    res = await fetchImpl(`${url.replace(/\/$/, '')}/pipeline`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify([
        ['INCR', ipKey],
        ['EXPIRE', ipKey, String(PER_IP_WINDOW_S), 'NX'],
        ['INCR', dayKey],
        ['EXPIRE', dayKey, String(DAY_S), 'NX'],
      ]),
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    return { allowed: false, reason: 'unavailable', configured: true };
  }
  if (!res.ok) return { allowed: false, reason: 'unavailable', configured: true };

  const results = await res.json();
  const ipCount = Number(results?.[0]?.result);
  const dayCount = Number(results?.[2]?.result);
  if (!Number.isFinite(ipCount) || !Number.isFinite(dayCount)) {
    return { allowed: false, reason: 'unavailable', configured: true };
  }
  if (dayCount > GLOBAL_LIMIT) return { allowed: false, reason: 'daily', configured: true };
  if (ipCount > PER_IP_LIMIT) return { allowed: false, reason: 'visitor', configured: true };
  return { allowed: true, configured: true };
}
