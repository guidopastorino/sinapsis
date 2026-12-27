import { and, count, eq } from "drizzle-orm";
import { db } from "@/db";
import { document } from "@/db/schema";
import type { Overview } from "@/lib/types";
import { getAgentByOrganization } from "@/server/agents";
import { ApiError, handlePrivate } from "@/server/api";
import {
  countConversations,
  listConversations,
} from "@/server/chat/conversations";

export function GET() {
  return handlePrivate(async (workspace) => {
    const [agent, [documents], conversations, recentConversations] =
      await Promise.all([
        getAgentByOrganization(workspace.id),
        db
          .select({ ready: count() })
          .from(document)
          .where(
            and(
              eq(document.organizationId, workspace.id),
              eq(document.status, "ready"),
            ),
          ),
        countConversations(workspace.id),
        listConversations(workspace.id, { limit: 5 }),
      ]);
    if (!agent) throw new ApiError(404, "No encontrado.");

    return Response.json({
      organization: { name: workspace.name, slug: workspace.slug },
      agent: { name: agent.name, status: agent.status },
      readyDocuments: documents.ready,
      conversations,
      recentConversations,
    } satisfies Overview);
  });
}
