import "server-only";
import { createAmazonBedrock } from "@ai-sdk/amazon-bedrock";
import { env } from "../env";

const bedrock = createAmazonBedrock({
  region: env.AWS_REGION,
  accessKeyId: env.AWS_ACCESS_KEY_ID,
  secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
});

const EMBEDDING_MODEL_ID = "amazon.titan-embed-text-v2:0";

export const chatModel = bedrock("amazon.nova-lite-v1:0");
export const embeddingModel = bedrock.embedding(EMBEDDING_MODEL_ID);
export { EMBEDDING_MODEL_ID };
