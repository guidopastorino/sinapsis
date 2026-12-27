import "server-only";
import { and, cosineDistance, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { document, documentChunk } from "@/db/schema";
import type { AgentLanguage } from "@/lib/languages";
import { embedQuery } from "../ai/embeddings";
import { fuseRankings } from "./fuse";

const MAX_RESULTS = 10;
const CANDIDATES = 30;

/** PostgreSQL text search configuration for each language. */
const TEXT_SEARCH_CONFIG: Record<AgentLanguage, string> = {
  es: "spanish",
  en: "english",
  pt: "portuguese",
  fr: "french",
  it: "italian",
  de: "german",
};

export type KnowledgeFragment = { documentName: string; content: string };

/**
 * Finds the fragments of one company's documents that best match a question,
 * given in one or more languages.
 *
 * Combines search by meaning with search by words. Embeddings alone miss short
 * facts inside longer fragments ("open on Saturdays"), and words alone miss
 * synonyms. There is no minimum score: right answers can score as low as
 * unrelated text, so the model decides what is relevant.
 */
export async function searchKnowledge(
  organizationId: string,
  queries: string[],
  language: AgentLanguage,
): Promise<KnowledgeFragment[]> {
  const uniqueQueries = [...new Set(queries)];
  const embeddings = await Promise.all(uniqueQueries.map(embedQuery));

  const inCompany = and(
    eq(documentChunk.organizationId, organizationId),
    eq(document.status, "ready"),
  );
  const searchIds = () =>
    db
      .select({ id: documentChunk.id })
      .from(documentChunk)
      .innerJoin(document, eq(document.id, documentChunk.documentId))
      .$dynamic();

  const distances = embeddings.map((embedding) =>
    cosineDistance(documentChunk.embedding, embedding),
  );
  const byMeaning = searchIds()
    .where(inCompany)
    .orderBy(sql`least(${sql.join(distances, sql`, `)})`)
    .limit(CANDIDATES);

  // Matches any of the words instead of all of them. The text is indexed on the
  // fly, which is fine for the few thousand fragments a company can have.
  const config = sql`${TEXT_SEARCH_CONFIG[language]}::regconfig`;
  const words = sql`to_tsvector(${config}, ${documentChunk.content})`;
  const anyWord = sql`replace(plainto_tsquery(${config}, ${uniqueQueries.join(" ")})::text, '&', '|')::tsquery`;
  const byWords = searchIds()
    .where(and(inCompany, sql`${words} @@ ${anyWord}`))
    .orderBy(desc(sql`ts_rank(${words}, ${anyWord})`))
    .limit(CANDIDATES);

  const rankings = await Promise.all([byMeaning, byWords]);
  const ids = fuseRankings(
    rankings.map((rows) => rows.map(({ id }) => id)),
  ).slice(0, MAX_RESULTS);
  if (ids.length === 0) return [];

  const rows = await db
    .select({
      id: documentChunk.id,
      documentName: document.name,
      content: documentChunk.content,
    })
    .from(documentChunk)
    .innerJoin(document, eq(document.id, documentChunk.documentId))
    .where(and(inCompany, inArray(documentChunk.id, ids)));

  return rows
    .sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
    .map(({ documentName, content }) => ({ documentName, content }));
}
