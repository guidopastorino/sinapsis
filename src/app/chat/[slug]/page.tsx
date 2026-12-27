import type { Metadata } from "next";
import { headers } from "next/headers";
import { Suspense } from "react";
import { Chat } from "@/components/chat/chat";
import { Logo } from "@/components/logo";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { chatLabels, pickChatLocale } from "@/lib/chat-labels";
import { getPublishedAgent } from "@/server/agents";

type Props = PageProps<"/chat/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const agent = await getPublishedAgent((await params).slug);
  if (!agent) return { title: "Chat", robots: { index: false } };
  return {
    title: { absolute: `${agent.name} · ${agent.organizationName}` },
    description: agent.welcomeMessage,
  };
}

export default function ChatPage({ params }: Props) {
  return (
    <div className="mx-auto flex h-dvh w-full max-w-2xl flex-col sm:py-6">
      <main className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background sm:rounded-2xl sm:border">
        <Suspense>
          <PublicChat params={params} />
        </Suspense>
      </main>
      <Logo className="mx-auto mt-3 text-base max-sm:hidden" />
    </div>
  );
}

async function PublicChat({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const agent = await getPublishedAgent(slug);
  const locale = pickChatLocale((await headers()).get("accept-language"));
  const labels = chatLabels(locale);

  if (!agent) {
    return (
      <Empty lang={locale}>
        <EmptyHeader>
          <EmptyTitle>{labels.unavailableTitle}</EmptyTitle>
          <EmptyDescription>{labels.unavailableText}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <Chat
      endpoint={`/api/chat/${slug}`}
      storageKey={`sinapsis:chat:${slug}`}
      agentName={agent.name}
      organizationName={agent.organizationName}
      welcomeMessage={agent.welcomeMessage}
      labels={labels}
    />
  );
}
