import "server-only";
import { ApiError } from "./api";
import { redis } from "./redis";

const MINUTE = { seconds: 60, retry: "Espera un minuto e inténtalo de nuevo." };
const DAY = { seconds: 60 * 60 * 24, retry: "Vuelve a intentarlo mañana." };
const WINDOWS = { minute: MINUTE, day: DAY };

/**
 * Fixed-window limit counted in Redis. If Redis is down the request goes
 * through: a customer's question matters more than an exact limit.
 */
export async function enforceRateLimit(
  key: string,
  limit: number,
  per: keyof typeof WINDOWS = "minute",
): Promise<void> {
  const { seconds, retry } = WINDOWS[per];
  const window = Math.floor(Date.now() / 1000 / seconds);
  const redisKey = `ratelimit:${per}:${key}:${window}`;
  const results = await redis
    .multi()
    .incr(redisKey)
    .expire(redisKey, seconds)
    .exec()
    .catch(() => null);

  const count = Number(results?.[0]?.[1] ?? 0);
  if (count > limit) {
    throw new ApiError(429, `Enviaste muchos mensajes. ${retry}`, {
      "Retry-After": String(seconds),
    });
  }
}
