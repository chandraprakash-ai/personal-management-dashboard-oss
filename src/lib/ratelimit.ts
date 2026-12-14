import { NextResponse } from 'next/server';

/**
 * Sliding-window in-memory Rate Limiter for Next.js API routes and Server Actions.
 * Tracks requests in sliding time windows per client identifier (IP, User ID, or API key).
 */

interface RateLimitRecord {
  timestamps: number[];
}

// Global in-memory storage for rate limits (persists across hot-reloads in dev and edge instances)
const rateLimitStore = new Map<string, RateLimitRecord>();

// Cleanup stale keys every 5 minutes to prevent memory leaks
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of rateLimitStore.entries()) {
      // Remove timestamps older than 10 minutes
      record.timestamps = record.timestamps.filter(ts => now - ts < 600000);
      if (record.timestamps.length === 0) {
        rateLimitStore.delete(key);
      }
    }
  }, 300000);
}

export interface RateLimitOptions {
  /** Maximum number of allowed requests in the time window. Default: 20 */
  limit?: number;
  /** Window size in seconds. Default: 60 (1 minute) */
  windowSeconds?: number;
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number; // Unix timestamp in seconds when the window resets
  retryAfter: number; // Seconds until user can retry
  headers: Record<string, string>;
}

/**
 * Extracts client IP from Request headers in Next.js / Edge / Serverless environments.
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp.trim();

  const cfIp = request.headers.get('cf-connecting-ip');
  if (cfIp) return cfIp.trim();

  return '127.0.0.1';
}

/**
 * Checks and increments rate limit for a specific identifier (IP or User ID).
 */
export function checkRateLimit(
  identifier: string,
  options: RateLimitOptions = {}
): RateLimitResult {
  const limit = options.limit ?? 20;
  const windowMs = (options.windowSeconds ?? 60) * 1000;
  const now = Date.now();
  const windowStart = now - windowMs;

  const record = rateLimitStore.get(identifier) || { timestamps: [] };

  // Filter out timestamps outside the active sliding window
  const activeTimestamps = record.timestamps.filter(ts => ts > windowStart);

  const isAllowed = activeTimestamps.length < limit;

  if (isAllowed) {
    activeTimestamps.push(now);
  }

  rateLimitStore.set(identifier, { timestamps: activeTimestamps });

  const remaining = Math.max(0, limit - activeTimestamps.length);
  const oldestTimestamp = activeTimestamps[0] || now;
  const resetTimestampMs = oldestTimestamp + windowMs;
  const resetSeconds = Math.ceil(resetTimestampMs / 1000);
  const retryAfterSeconds = Math.max(1, Math.ceil((resetTimestampMs - now) / 1000));

  const headers: Record<string, string> = {
    'X-RateLimit-Limit': limit.toString(),
    'X-RateLimit-Remaining': remaining.toString(),
    'X-RateLimit-Reset': resetSeconds.toString(),
  };

  if (!isAllowed) {
    headers['Retry-After'] = retryAfterSeconds.toString();
  }

  return {
    success: isAllowed,
    limit,
    remaining,
    reset: resetSeconds,
    retryAfter: retryAfterSeconds,
    headers,
  };
}

/**
 * Creates a standard HTTP 429 Too Many Requests response with proper headers.
 */
export function createRateLimitExceededResponse(result: RateLimitResult) {
  return NextResponse.json(
    {
      error: 'Too Many Requests',
      message: `Rate limit exceeded. Please retry after ${result.retryAfter} seconds.`,
      limit: result.limit,
      remaining: 0,
      retryAfter: result.retryAfter,
    },
    {
      status: 429,
      headers: result.headers,
    }
  );
}
