import Link from "next/link";
import { formatDateTime } from "@/lib/format";
import type { ConversationItem } from "@/lib/types";

export function ConversationList({ items }: { items: ConversationItem[] }) {
  return (
    <ul className="divide-y overflow-hidden rounded-xl border bg-card">
      {items.map(({ id, firstMessage, createdAt, messageCount }) => (
        <li key={id}>
          <Link
            href={`/dashboard/conversations/${id}`}
            className="flex flex-col gap-1 px-4 py-3 outline-none transition-colors hover:bg-muted/60 focus-visible:bg-muted sm:flex-row sm:items-center sm:gap-6"
          >
            <span dir="auto" className="min-w-0 flex-1 truncate font-medium">
              {firstMessage}
            </span>
            <span className="flex shrink-0 gap-4 text-muted-foreground text-sm tabular-nums">
              <span>
                {messageCount} {messageCount === 1 ? "mensaje" : "mensajes"}
              </span>
              <time dateTime={createdAt}>{formatDateTime(createdAt)}</time>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
