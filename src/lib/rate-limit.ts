
interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const requests = new Map<string, RateLimitEntry>();

const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 30;

export function checkRateLimit(
  key: string,
  maxRequests = MAX_REQUESTS
): {
  allowed: boolean;
  remaining: number;
  resetAt: number;
} {
  const now = Date.now();
  const existing = requests.get(key);

  if (!existing || now >= existing.resetAt) {
    const resetAt = now + WINDOW_MS;

    requests.set(key, {
      count: 1,
      resetAt
    });

    return {
      allowed: true,
      remaining: maxRequests - 1,
      resetAt
    };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: existing.resetAt
    };
  }

  existing.count += 1;

  return {
    allowed: true,
    remaining: maxRequests - existing.count,
    resetAt: existing.resetAt
  };
}
