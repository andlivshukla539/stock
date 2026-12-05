type Bucket = {
    count: number;
    resetAt: number;
};

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 5_000;

const prune = (now: number) => {
    if (buckets.size < MAX_BUCKETS) return;

    for (const [key, bucket] of buckets) {
        if (bucket.resetAt <= now) buckets.delete(key);
    }

    // Still oversized after pruning: drop the oldest entries.
    if (buckets.size >= MAX_BUCKETS) {
        const overflow = buckets.size - MAX_BUCKETS + 1;
        let removed = 0;
        for (const key of buckets.keys()) {
            buckets.delete(key);
            if (++removed >= overflow) break;
        }
    }
};

export type RateLimitResult = {
    success: boolean;
    remaining: number;
    retryAfterSeconds: number;
};

/**
 * Fixed-window rate limiter. Good enough to stop accidental loops and
 * casual abuse of server actions that proxy third-party APIs.
 * Per-process only: use a shared store if the app scales horizontally.
 */
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
    const now = Date.now();
    prune(now);

    const bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
        buckets.set(key, { count: 1, resetAt: now + windowMs });
        return { success: true, remaining: Math.max(limit - 1, 0), retryAfterSeconds: 0 };
    }

    if (bucket.count >= limit) {
        return {
            success: false,
            remaining: 0,
            retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
        };
    }

    bucket.count += 1;

    return { success: true, remaining: Math.max(limit - bucket.count, 0), retryAfterSeconds: 0 };
}
