import { count, eq } from "drizzle-orm";
import { after } from "next/server";
import { db } from "@/db";
import { document, organization } from "@/db/schema";
import { MAX_DOCUMENTS } from "@/lib/plans";
import { MAX_FILE_SIZE } from "@/lib/upload";
import { ApiError, handlePrivate } from "@/server/api";
import { listDocuments } from "@/server/knowledge/documents";
import { detectKind } from "@/server/knowledge/extract";
import { processDocument } from "@/server/knowledge/process";

// Documents are processed after the response, within this time limit.
export const maxDuration = 300;

export function GET() {
  return handlePrivate(async (workspace) =>
    Response.json(await listDocuments(workspace.id)),
  );
}

export function POST(request: Request) {
  return handlePrivate(async (workspace) => {
    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) throw new ApiError(400, "Elige un archivo.");
    if (file.size === 0) throw new ApiError(400, "El archivo está vacío.");
    if (file.size > MAX_FILE_SIZE) {
      throw new ApiError(413, "El archivo supera el máximo de 4 MB.");
    }

    const content = Buffer.from(await file.arrayBuffer());
    const kind = detectKind(file.name, content);
    if (!kind) throw new ApiError(415, "Solo se aceptan archivos PDF o TXT.");

    const created = await db.transaction(async (tx) => {
      // Uploads of one company wait for each other, so none skips the limit.
      await tx
        .select({ id: organization.id })
        .from(organization)
        .where(eq(organization.id, workspace.id))
        .for("no key update");
      const [documents] = await tx
        .select({ total: count() })
        .from(document)
        .where(eq(document.organizationId, workspace.id));
      if (documents.total >= MAX_DOCUMENTS) {
        throw new ApiError(
          409,
          `Puedes tener hasta ${MAX_DOCUMENTS} documentos. Elimina alguno para subir otro.`,
        );
      }
      const [row] = await tx
        .insert(document)
        .values({
          organizationId: workspace.id,
          name: file.name.slice(0, 200),
          kind,
          size: file.size,
          content,
        })
        .returning({ id: document.id });
      return row;
    });

    after(() => processDocument(created.id));
    return Response.json(created, { status: 201 });
  });
}
