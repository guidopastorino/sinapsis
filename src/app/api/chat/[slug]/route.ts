import type { NextRequest } from "next/server";
import { chatRequestSchema } from "@/lib/schemas";
import { getPublishedAgent } from "@/server/agents";
import { ApiError, handle, parseId, readJson } from "@/server/api";
import { getConversation } from "@/server/chat/conversations";
import { replyToMessage } from "@/server/chat/reply";
import { enforceRateLimit } from "@/server/rate-limit";

export const maxDuration = 60;

const MESSAGES_PER_MINUTE = 20;

async function requireAgent(slug: string) {
  const agent = await getPublishedAgent(slug);
  if (!agent) throw new ApiError(404, "Este asistente no está disponible.");
  return agent;
}

/** Restores a conversation the customer started earlier in this browser. */
export function GET(
  request: NextRequest,
  { params }: RouteContext<"/api/chat/[slug]">,
) {
  return handle(async () => {
    const agent = await requireAgent((await params).slug);
    const id = parseId(
      request.nextUrl.searchParams.get("conversationId") ?? "",
    );
    const conversation = await getConversation(agent.organizationId, id);
    if (!conversation) throw new ApiError(404, "No encontrado.");
    return Response.json(conversation);
  });
}

export function POST(
  request: Request,
  { params }: RouteContext<"/api/chat/[slug]">,
) {
  return handle(async () => {
    const agent = await requireAgent((await params).slug);
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
    await enforceRateLimit(
      `chat:${agent.organizationId}:${ip}`,
      MESSAGES_PER_MINUTE,
    );

    const body = await readJson(request, chatRequestSchema);
    return replyToMessage({
      agent,
      conversationId: body.conversationId,
      messageId: body.messageId,
      text: body.message,
      isPreview: false,
    });
  });
}
