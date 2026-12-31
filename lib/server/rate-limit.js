import "server-only";
import { eq, lt, sql } from "drizzle-orm";
import { db, rateLimits } from "./db";

// Adds one attempt for `key`. Returns ok:false once `limit` is passed inside the window.
export async function hit(key, limit, windowSeconds) {
  const resetAt = new Date(Date.now() + windowSeconds * 1000);
  const [row] = await db
    .insert(rateLimits)
    .values({ key, count: 1, resetAt })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        count: sql`case when ${rateLimits.resetAt} < now() then 1 else ${rateLimits.count} + 1 end`,
        resetAt: sql`case when ${rateLimits.resetAt} < now() then ${resetAt.toISOString()}::timestamptz else ${rateLimits.resetAt} end`,
      },
    })
    .returning();
  // now and then, clear out counters that finished more than a day ago (keeps the table small)
  if (Math.random() < 0.01) pruneLimits().catch(() => {});
  const retryAfter = Math.max(1, Math.ceil((row.resetAt.getTime() - Date.now()) / 1000));
  return { ok: row.count <= limit, count: row.count, retryAfter };
}

// Is `key` already over the limit? (doesn't add an attempt)
export async function isBlocked(key, limit) {
  const [row] = await db.select().from(rateLimits).where(eq(rateLimits.key, key));
  return !!row && row.resetAt > new Date() && row.count >= limit;
}

export const clearLimit = (key) => db.delete(rateLimits).where(eq(rateLimits.key, key));

export const pruneLimits = () => db.delete(rateLimits).where(lt(rateLimits.resetAt, new Date(Date.now() - 864e5)));
