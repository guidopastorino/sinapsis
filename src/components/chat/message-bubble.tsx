import type { ReactNode } from "react";
import type { ChatLabels } from "@/lib/chat-labels";
import { cn } from "@/lib/utils";
import { Markdown } from "./markdown";

export function MessageBubble({
  author,
  text,
  labels,
  streaming,
  footer,
}: {
  author: "user" | "assistant";
  text: string;
  labels: ChatLabels;
  streaming?: boolean;
  footer?: ReactNode;
}) {
  const isUser = author === "user";
  return (
    <div className={cn("flex flex-col gap-1", isUser && "items-end")}>
      <div
        // Customers write in any language, right-to-left ones included.
        dir="auto"
        className={cn(
          "w-fit max-w-[88%] rounded-2xl px-4 py-2.5 leading-relaxed [overflow-wrap:anywhere]",
          isUser
            ? "whitespace-pre-wrap rounded-br-sm bg-primary text-primary-foreground"
            : "rounded-bl-sm border bg-card",
        )}
      >
        {isUser ? (
          text
        ) : (
          <Markdown labels={labels} streaming={streaming}>
            {text}
          </Markdown>
        )}
      </div>
      {footer}
    </div>
  );
}
