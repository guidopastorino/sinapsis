import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { document, documentChunk } from "@/db/schema";
import { embedDocuments } from "../ai/embeddings";
import { splitIntoChunks } from "./chunk";
import { DocumentError, extractText } from "./extract";

const MAX_CHUNKS = 1000;
const BATCH_SIZE = 20;
/** Stops before the route's `maxDuration`, leaving time to save the state. */
const TIME_LIMIT_MS = 280_000;

/** Extracts, splits and embeds a pending document. Never throws. */
export async function processDocument(documentId: string): Promise<void> {
  const deadline = AbortSignal.timeout(TIME_LIMIT_MS);
  try {
    // Claiming the row first keeps two runs from processing the same document.
    const [claimed] = await db
      .update(document)
      .set({ status: "processing", error: null })
      .where(and(eq(document.id, documentId), eq(document.status, "pending")))
      .returning();
    if (!claimed?.content) return;

    const text = await extractText(claimed.kind, claimed.content);
    const chunks = splitIntoChunks(text);
    if (chunks.length === 0) {
      throw new DocumentError(
        "El archivo no tiene texto. Si es un escaneo, sube una versión con texto seleccionable.",
      );
    }
    if (chunks.length > MAX_CHUNKS) {
      throw new DocumentError(
        "El documento es demasiado largo. Divídelo en archivos más pequeños.",
      );
    }

    // Each batch is saved as soon as it is ready, so a retry continues where
    // the last run stopped. Searches ignore documents that are not ready.
    const saved = await db
      .select({ position: documentChunk.position })
      .from(documentChunk)
      .where(eq(documentChunk.documentId, documentId));
    const done = new Set(saved.map((row) => row.position));
    const missing = chunks
      .map((content, position) => ({ content, position }))
      .filter(({ position }) => !done.has(position));

    for (let start = 0; start < missing.length; start += BATCH_SIZE) {
      const batch = missing.slice(start, start + BATCH_SIZE);
      // The file name often carries the topic ("envios.pdf"), so embed it too.
      const embeddings = await embedDocuments(
        batch.map(({ content }) => `${claimed.name}\n\n${content}`),
        deadline,
      );
      await db.insert(documentChunk).values(
        batch.map((chunk, index) => ({
          ...chunk,
          documentId,
          organizationId: claimed.organizationId,
          embedding: embeddings[index],
        })),
      );
    }

    await db
      .update(document)
      .set({ status: "ready", content: null })
      .where(eq(document.id, documentId));
  } catch (error) {
    if (!(error instanceof DocumentError)) {
      console.error("Document processing failed:", error);
    }
    const reason =
      error instanceof DocumentError
        ? error.message
        : deadline.aborted
          ? "El documento es largo y no terminamos de procesarlo. Reintenta para continuar donde quedó."
          : "No pudimos procesar el documento. Inténtalo de nuevo.";
    await db
      .update(document)
      .set({ status: "error", error: reason })
      .where(
        and(
          eq(document.id, documentId),
          inArray(document.status, ["pending", "processing"]),
        ),
      )
      .catch(console.error);
  }
}
