import "server-only";
import Redis from "ioredis";
import { env } from "./env";

const globalForRedis = globalThis as unknown as { redis?: Redis };

// Same client for the local Docker Redis and for Upstash (rediss:// URL). Redis
// only holds caches and counters, so commands fail fast instead of queueing and
// callers carry on without it.
export const redis =
  globalForRedis.redis ??
  new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: 1,
    connectTimeout: 2000,
    commandTimeout: 1000,
  }).on("error", (error) => console.error("Redis error:", error.message));

if (process.env.NODE_ENV !== "production") globalForRedis.redis = redis;
