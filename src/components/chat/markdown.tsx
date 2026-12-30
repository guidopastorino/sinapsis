"use client";

import { useMemo } from "react";
import { type LinkSafetyConfig, Streamdown } from "streamdown";
import type { ChatLabels } from "@/lib/chat-labels";
import { LinkDialog } from "./link-dialog";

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
  const linkSafety = useMemo<LinkSafetyConfig>(
    () => ({
      enabled: true,
      renderModal: (props) => (
        <LinkDialog {...props} labels={labels.linkNotice} />
      ),
    }),
    [labels],
  );

  return (
    <Streamdown
      mode={streaming ? "streaming" : "static"}
      controls={false}
      linkSafety={linkSafety}
      disallowedElements={["img"]}
      // The dark theme's primary is too dark to read as text.
      className="space-y-2 dark:[&_[data-streamdown=link]]:text-blue-400 [&_li]:py-0"
    >
      {children}
    </Streamdown>
  );
}
