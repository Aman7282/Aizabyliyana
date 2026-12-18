import "server-only";
import { db } from "@/lib/db";

/**
 * Sliding-window rate limiter backed by the database (works across multiple server instances).
 * Returns true if the action is allowed (and records the hit), false if the limit is exceeded.
 */
export async function rateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  const since = new Date(Date.now() - windowMs);
  const count = await db.rateLimitEvent.count({ where: { key, createdAt: { gte: since } } });
  if (count >= limit) return false;
  await db.rateLimitEvent.create({ data: { key } });

  // Opportunistic cleanup (~1% of calls) of events older than 24h
  if (Math.random() < 0.01) {
    await db.rateLimitEvent
      .deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 86_400_000) } } })
      .catch(() => {});
  }
  return true;
}

export async function countRecent(key: string, windowMs: number): Promise<number> {
  return db.rateLimitEvent.count({ where: { key, createdAt: { gte: new Date(Date.now() - windowMs) } } });
}

export async function recordHit(key: string): Promise<void> {
  await db.rateLimitEvent.create({ data: { key } });
}
