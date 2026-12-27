import "server-only";
import { and, asc, count, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { conversation, message } from "@/db/schema";
import type {
  ConversationDetail,
  ConversationItem,
  MessageItem,
} from "@/lib/types";

/** Real customer conversations of a company, without its own test chats. */
const ofCustomers = (organizationId: string) =>
  and(
    eq(conversation.organizationId, organizationId),
    eq(conversation.isPreview, false),
  );

export async function countConversations(
  organizationId: string,
): Promise<number> {
  const [row] = await db
    .select({ total: count() })
    .from(conversation)
    .where(ofCustomers(organizationId));
  return row.total;
}

export async function listConversations(
  organizationId: string,
  { limit, offset = 0 }: { limit: number; offset?: number },
): Promise<ConversationItem[]> {
  const rows = await db
    .select({
      id: conversation.id,
      createdAt: conversation.createdAt,
      updatedAt: conversation.updatedAt,
      firstMessage: sql<string>`coalesce((
        select left(m.content, 200) from ${message} m
        where m.conversation_id = ${conversation}.id and m.role = 'user'
        order by m.created_at limit 1
      ), '')`,
      messageCount: sql<number>`(
        select count(*)::int from ${message} m
        where m.conversation_id = ${conversation}.id
      )`,
    })
    .from(conversation)
    .where(ofCustomers(organizationId))
    .orderBy(desc(conversation.updatedAt), desc(conversation.id))
    .limit(limit)
    .offset(offset);

  return rows.map((row) => ({
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

/** A conversation with all its messages, only if it belongs to the company. */
export async function getConversation(
  organizationId: string,
  conversationId: string,
): Promise<ConversationDetail | null> {
  const [row] = await db
    .select({ id: conversation.id, createdAt: conversation.createdAt })
    .from(conversation)
    .where(
      and(eq(conversation.id, conversationId), ofCustomers(organizationId)),
    );
  if (!row) return null;

  const messages = await db
    .select({
      id: message.id,
      role: message.role,
      content: message.content,
      createdAt: message.createdAt,
    })
    .from(message)
    .where(eq(message.conversationId, conversationId))
    .orderBy(asc(message.createdAt));

  return {
    id: row.id,
    createdAt: row.createdAt.toISOString(),
    messages: messages.map(
      (item): MessageItem => ({
        ...item,
        createdAt: item.createdAt.toISOString(),
      }),
    ),
  };
}
