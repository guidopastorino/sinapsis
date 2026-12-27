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
      className="space-y-2 [&_li]:py-0"
    >
      {children}
    </Streamdown>
  );
}
