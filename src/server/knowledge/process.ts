import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { document, documentChunk } from "@/db/schema";
import { embedDocuments } from "../ai/embeddings";
import { splitIntoChunks } from "./chunk";
import { DocumentError, extractText } from "./extract";

const MAX_CHUNKS = 2000;
const INSERT_BATCH = 200;

/** Extracts, splits and embeds a pending document. Never throws. */
export async function processDocument(documentId: string): Promise<void> {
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

    // The file name often carries the topic ("envios.pdf"), so embed it too.
    const embeddings = await embedDocuments(
      chunks.map((chunk) => `${claimed.name}\n\n${chunk}`),
    );
    const rows = chunks.map((content, position) => ({
      documentId,
      organizationId: claimed.organizationId,
      position,
      content,
      embedding: embeddings[position],
    }));

    await db.transaction(async (tx) => {
      await tx
        .delete(documentChunk)
        .where(eq(documentChunk.documentId, documentId));
      for (let start = 0; start < rows.length; start += INSERT_BATCH) {
        await tx
          .insert(documentChunk)
          .values(rows.slice(start, start + INSERT_BATCH));
      }
      await tx
        .update(document)
        .set({ status: "ready", content: null })
        .where(eq(document.id, documentId));
    });
  } catch (error) {
    const isDocumentError = error instanceof DocumentError;
    if (!isDocumentError) console.error("Document processing failed:", error);
    await db
      .update(document)
      .set({
        status: "error",
        error: isDocumentError
          ? error.message
          : "No pudimos procesar el documento. Inténtalo de nuevo.",
      })
      .where(
        and(
          eq(document.id, documentId),
          inArray(document.status, ["pending", "processing"]),
        ),
      )
      .catch(console.error);
  }
}
