"use client";

import { Streamdown } from "streamdown";

/** Renders an answer. Images are dropped: a document could smuggle one in. */
export function Markdown({
  children,
  streaming = false,
}: {
  children: string;
  streaming?: boolean;
}) {
  return (
    <Streamdown
      mode={streaming ? "streaming" : "static"}
      controls={false}
      disallowedElements={["img"]}
      // Streamdown draws links as buttons, and the dark theme's primary is too
      // dark to read as text.
      className="space-y-2 [&_[data-streamdown=link]]:cursor-pointer dark:[&_[data-streamdown=link]]:text-blue-400 [&_li]:py-0"
    >
      {children}
    </Streamdown>
  );
}
