import "server-only";
import { and, cosineDistance, desc, eq, gt, sql } from "drizzle-orm";
import { db } from "@/db";
import { document, documentChunk } from "@/db/schema";
import { embedQuery } from "../ai/embeddings";

const MAX_RESULTS = 6;
const MIN_SIMILARITY = 0.1;

export type KnowledgeFragment = {
  documentName: string;
  content: string;
  similarity: number;
};

/** Finds the fragments of one company's documents closest to the question. */
export async function searchKnowledge(
  organizationId: string,
  query: string,
): Promise<KnowledgeFragment[]> {
  const embedding = await embedQuery(query);
  const similarity = sql<number>`1 - (${cosineDistance(documentChunk.embedding, embedding)})`;

  return db
    .select({
      documentName: document.name,
      content: documentChunk.content,
      similarity,
    })
    .from(documentChunk)
    .innerJoin(document, eq(document.id, documentChunk.documentId))
    .where(
      and(
        eq(documentChunk.organizationId, organizationId),
        gt(similarity, MIN_SIMILARITY),
      ),
    )
    .orderBy(desc(similarity))
    .limit(MAX_RESULTS);
}
