"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { MessageBubble } from "@/components/chat/message-bubble";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryState } from "@/components/dashboard/query-state";
import { chatLabels } from "@/lib/chat-labels";
import { formatDateTime } from "@/lib/format";
import { conversationQuery } from "@/lib/queries";

export function ConversationView({ id }: { id: string }) {
  const query = useQuery(conversationQuery(id));

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href="/dashboard/conversations"
        className="mb-4 inline-flex items-center gap-1.5 text-muted-foreground text-sm hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" /> Conversaciones
      </Link>
      <QueryState query={query}>
        {({ createdAt, messages }) => (
          <>
            <PageHeader
              title="Conversación"
              description={`Empezó el ${formatDateTime(createdAt)}`}
            />
            <ol className="space-y-5">
              {messages.map(({ id, role, content, createdAt }) => (
                <li key={id}>
                  <MessageBubble
                    author={role}
                    text={content}
                    labels={chatLabels("es")}
                    footer={
                      <span className="px-1 text-muted-foreground text-xs">
                        {role === "user" ? "Cliente" : "Agente"},{" "}
                        <time dateTime={createdAt}>
                          {formatDateTime(createdAt)}
                        </time>
                      </span>
                    }
                  />
                </li>
              ))}
            </ol>
          </>
        )}
      </QueryState>
    </div>
  );
}
