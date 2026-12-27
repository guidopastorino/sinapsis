import "server-only";
import { ApiError } from "./api";
import { redis } from "./redis";

const WINDOW_SECONDS = 60;

/**
 * Fixed-window limit counted in Redis. If Redis is down the request goes
 * through: a customer's question matters more than an exact limit.
 */
export async function enforceRateLimit(
  key: string,
  limit: number,
): Promise<void> {
  const window = Math.floor(Date.now() / 1000 / WINDOW_SECONDS);
  const redisKey = `ratelimit:${key}:${window}`;
  const results = await redis
    .multi()
    .incr(redisKey)
    .expire(redisKey, WINDOW_SECONDS)
    .exec()
    .catch(() => null);

  const count = Number(results?.[0]?.[1] ?? 0);
  if (count > limit) {
    throw new ApiError(
      429,
      "Enviaste muchos mensajes seguidos. Espera un minuto e inténtalo de nuevo.",
      { "Retry-After": String(WINDOW_SECONDS) },
    );
  }
}
