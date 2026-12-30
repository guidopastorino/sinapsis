"use client";

import { Streamdown } from "streamdown";
import type { ChatLabels } from "@/lib/chat-labels";

/** Renders an answer. Images are dropped: a document could smuggle one in. */
export function Markdown({
  children,
  labels,
  streaming = false,
}: {
  children: string;
  labels: ChatLabels;
  streaming?: boolean;
}) {
  return (
    <Streamdown
      mode={streaming ? "streaming" : "static"}
      controls={false}
      translations={labels.linkNotice}
      disallowedElements={["img"]}
      // The dark theme's primary is too dark to read as text.
      className="space-y-2 dark:[&_[data-streamdown=link]]:text-blue-400 [&_li]:py-0"
    >
      {children}
    </Streamdown>
  );
}
