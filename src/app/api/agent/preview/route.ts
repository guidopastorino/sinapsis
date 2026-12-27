import { chatRequestSchema } from "@/lib/schemas";
import { getAgentByOrganization } from "@/server/agents";
import { ApiError, handlePrivate, readJson } from "@/server/api";
import { replyToMessage } from "@/server/chat/reply";
import { enforceRateLimit } from "@/server/rate-limit";

export const maxDuration = 60;

/** Lets the team try the agent before publishing it. */
export function POST(request: Request) {
  return handlePrivate(async (workspace) => {
    const agent = await getAgentByOrganization(workspace.id);
    if (!agent) throw new ApiError(404, "No encontrado.");
    await enforceRateLimit(`preview:${workspace.id}`, 30);

    const body = await readJson(request, chatRequestSchema);
    return replyToMessage({
      agent,
      conversationId: body.conversationId,
      messageId: body.messageId,
      text: body.message,
      isPreview: true,
    });
  });
}
