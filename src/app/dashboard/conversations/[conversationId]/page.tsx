import type { Metadata } from "next";
import { Suspense } from "react";
import { ConversationView } from "./conversation-view";

export const metadata: Metadata = { title: "Conversación" };

type Props = PageProps<"/dashboard/conversations/[conversationId]">;

export default function ConversationPage({ params }: Props) {
  return (
    <Suspense>
      {params.then(({ conversationId }) => (
        <ConversationView id={conversationId} />
      ))}
    </Suspense>
  );
}
