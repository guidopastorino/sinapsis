import { ApiError, handlePrivate, parseId } from "@/server/api";
import { getConversation } from "@/server/chat/conversations";

export function GET(
  _request: Request,
  { params }: RouteContext<"/api/conversations/[conversationId]">,
) {
  return handlePrivate(async (workspace) => {
    const id = parseId((await params).conversationId);
    const conversation = await getConversation(workspace.id, id);
    if (!conversation) throw new ApiError(404, "No encontrado.");
    return Response.json(conversation);
  });
}
