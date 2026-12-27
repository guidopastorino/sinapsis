import type { NextRequest } from "next/server";
import { z } from "zod";
import type { ConversationPage } from "@/lib/types";
import { handlePrivate } from "@/server/api";
import {
  countConversations,
  listConversations,
} from "@/server/chat/conversations";

const PAGE_SIZE = 20;
const pageSchema = z.coerce.number().int().min(1).max(100_000).catch(1);

export function GET(request: NextRequest) {
  return handlePrivate(async (workspace) => {
    const page = pageSchema.parse(
      request.nextUrl.searchParams.get("page") ?? 1,
    );
    const [items, total] = await Promise.all([
      listConversations(workspace.id, {
        limit: PAGE_SIZE,
        offset: (page - 1) * PAGE_SIZE,
      }),
      countConversations(workspace.id),
    ]);
    return Response.json({
      items,
      total,
      page,
      pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    } satisfies ConversationPage);
  });
}
