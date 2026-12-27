import "server-only";
import { createHash } from "node:crypto";
import { embed, embedMany } from "ai";
import { EMBEDDING_DIMENSIONS } from "@/db/schema";
import { redis } from "../redis";
import { EMBEDDING_MODEL_ID, embeddingModel } from "./models";

const providerOptions = {
  bedrock: { dimensions: EMBEDDING_DIMENSIONS, normalize: true },
} as const;

const QUERY_CACHE_SECONDS = 60 * 60 * 24 * 7;

/**
 * Titan embeds one text per call and new AWS accounts allow few calls per
 * minute, so keep the parallelism low and wait out a full minute of throttling
 * (the SDK backs off 2, 4, 8, 16 and 32 seconds).
 */
export async function embedDocuments(
  texts: string[],
  abortSignal: AbortSignal,
): Promise<number[][]> {
  const { embeddings } = await embedMany({
    model: embeddingModel,
    values: texts,
    maxParallelCalls: 4,
    maxRetries: 5,
    abortSignal,
    providerOptions,
  });
  return embeddings;
}

/**
 * Embeds a search query, reusing the result from Redis when the same question
 * was asked before. The vector depends only on the text, so companies can share
 * the cache without seeing anything from each other.
 */
export async function embedQuery(text: string): Promise<number[]> {
  const hash = createHash("sha256").update(text).digest("hex");
  const key = `embedding:${EMBEDDING_MODEL_ID}:${EMBEDDING_DIMENSIONS}:${hash}`;

  const cached = await redis.get(key).catch(() => null);
  if (cached) return JSON.parse(cached);

  const { embedding } = await embed({
    model: embeddingModel,
    value: text,
    // A customer is waiting, and there is a fallback without embeddings.
    maxRetries: 1,
    providerOptions,
  });
  await redis
    .set(key, JSON.stringify(embedding), "EX", QUERY_CACHE_SECONDS)
    .catch(() => null);
  return embedding;
}
