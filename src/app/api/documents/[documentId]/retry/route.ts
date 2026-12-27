import { after } from "next/server";
import { ApiError, handlePrivate, parseId } from "@/server/api";
import { requeueDocument } from "@/server/knowledge/documents";
import { processDocument } from "@/server/knowledge/process";

export const maxDuration = 300;

export function POST(
  _request: Request,
  { params }: RouteContext<"/api/documents/[documentId]/retry">,
) {
  return handlePrivate(async (workspace) => {
    const documentId = parseId((await params).documentId);
    if (!(await requeueDocument(workspace.id, documentId))) {
      throw new ApiError(409, "Este documento no se puede reintentar.");
    }
    after(() => processDocument(documentId));
    return new Response(null, { status: 202 });
  });
}
