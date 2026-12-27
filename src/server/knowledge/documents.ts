import "server-only";
import { and, desc, eq, inArray, isNotNull, lt, or } from "drizzle-orm";
import { db } from "@/db";
import { document } from "@/db/schema";
import type { DocumentItem } from "@/lib/types";

/** Longer than a processing run can last (`maxDuration` of the routes). */
const STALE_AFTER_MS = 6 * 60 * 1000;

const columns = {
  id: document.id,
  name: document.name,
  kind: document.kind,
  size: document.size,
  status: document.status,
  error: document.error,
  createdAt: document.createdAt,
  updatedAt: document.updatedAt,
};

export async function listDocuments(
  organizationId: string,
): Promise<DocumentItem[]> {
  const rows = await db
    .select(columns)
    .from(document)
    .where(eq(document.organizationId, organizationId))
    .orderBy(desc(document.createdAt));

  return rows.map(({ updatedAt, createdAt, ...row }) => {
    // If the server stopped halfway, nobody will finish the job: offer a retry.
    const interrupted =
      (row.status === "pending" || row.status === "processing") &&
      Date.now() - updatedAt.getTime() > STALE_AFTER_MS;
    return {
      ...row,
      createdAt: createdAt.toISOString(),
      ...(interrupted && {
        status: "error" as const,
        error: "El procesamiento se interrumpió. Inténtalo de nuevo.",
      }),
    };
  });
}

/** Puts a failed or interrupted document back in the queue. */
export async function requeueDocument(
  organizationId: string,
  documentId: string,
): Promise<boolean> {
  const rows = await db
    .update(document)
    .set({ status: "pending", error: null })
    .where(
      and(
        eq(document.id, documentId),
        eq(document.organizationId, organizationId),
        isNotNull(document.content),
        or(
          eq(document.status, "error"),
          and(
            inArray(document.status, ["pending", "processing"]),
            lt(document.updatedAt, new Date(Date.now() - STALE_AFTER_MS)),
          ),
        ),
      ),
    )
    .returning({ id: document.id });
  return rows.length > 0;
}
