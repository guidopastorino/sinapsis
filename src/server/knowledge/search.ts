import "server-only";
import { and, cosineDistance, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { document, documentChunk } from "@/db/schema";
import { embedQuery } from "../ai/embeddings";

const MAX_RESULTS = 8;

export type KnowledgeFragment = { documentName: string; content: string };

/**
 * Finds the fragments of one company's documents closest to any of the queries,
 * which are the same question in different languages.
 *
 * There is no minimum similarity: with Titan, right answers to short questions
 * score as low as unrelated text, so the model decides what is relevant.
 */
export async function searchKnowledge(
  organizationId: string,
  queries: string[],
): Promise<KnowledgeFragment[]> {
  const embeddings = await Promise.all([...new Set(queries)].map(embedQuery));
  const distances = embeddings.map((embedding) =>
    cosineDistance(documentChunk.embedding, embedding),
  );

  return db
    .select({ documentName: document.name, content: documentChunk.content })
    .from(documentChunk)
    .innerJoin(document, eq(document.id, documentChunk.documentId))
    .where(
      and(
        eq(documentChunk.organizationId, organizationId),
        eq(document.status, "ready"),
      ),
    )
    .orderBy(sql`least(${sql.join(distances, sql`, `)})`)
    .limit(MAX_RESULTS);
}
