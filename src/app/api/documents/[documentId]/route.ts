import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { document } from "@/db/schema";
import { ApiError, handlePrivate, parseId } from "@/server/api";

export function DELETE(
  _request: Request,
  { params }: RouteContext<"/api/documents/[documentId]">,
) {
  return handlePrivate(async (workspace) => {
    const documentId = parseId((await params).documentId);
    // Its fragments are removed with it, so the agent stops using them at once.
    const deleted = await db
      .delete(document)
      .where(
        and(
          eq(document.id, documentId),
          eq(document.organizationId, workspace.id),
        ),
      )
      .returning({ id: document.id });
    if (deleted.length === 0) throw new ApiError(404, "No encontrado.");
    return new Response(null, { status: 204 });
  });
}
