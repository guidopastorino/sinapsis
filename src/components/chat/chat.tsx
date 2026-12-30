"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { ArrowUpIcon, SquarePenIcon } from "lucide-react";
import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import type { ChatLabels } from "@/lib/chat-labels";
import { MAX_MESSAGE_LENGTH } from "@/lib/schemas";
import type { ConversationDetail } from "@/lib/types";
import { MessageBubble } from "./message-bubble";

type ChatProps = {
  endpoint: string;
  agentName: string;
  organizationName: string;
  welcomeMessage: string;
  labels: ChatLabels;
  /** Remembers the conversation in this browser under this key. */
  storageKey?: string;
};

type Session = { id: string; messages: UIMessage[] };

const newSession = (): Session => ({ id: crypto.randomUUID(), messages: [] });

// Storage can be blocked by the browser; the chat works without it.
function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStored(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {}
}

type Refusal = "tooMany" | "dailyLimit" | "noResponses";

/** Why the server refused a message, or null if it did not. */
function refusalOf(response: Response): Refusal | null {
  if (response.status === 402) return "noResponses";
  if (response.status !== 429) return null;
  return Number(response.headers.get("Retry-After")) > 60
    ? "dailyLimit"
    : "tooMany";
}

async function restoreSession(endpoint: string, id: string): Promise<Session> {
  const response = await fetch(`${endpoint}?conversationId=${id}`);
  // Keep the id after a server problem, so the conversation is not lost.
  if (!response.ok) {
    return response.status === 404 ? newSession() : { id, messages: [] };
  }
  const conversation: ConversationDetail = await response.json();
  return {
    id,
    messages: conversation.messages.map((message) => ({
      id: message.id,
      role: message.role,
      parts: [{ type: "text", text: message.content }],
    })),
  };
}

export function Chat({ endpoint, storageKey, ...props }: ChatProps) {
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    let active = true;
    const stored = storageKey && readStored(storageKey);
    const restored = stored
      ? restoreSession(endpoint, stored).catch(() => ({
          id: stored,
          messages: [],
        }))
      : Promise.resolve(newSession());
    restored.then((next) => active && setSession(next));
    return () => {
      active = false;
    };
  }, [endpoint, storageKey]);

  if (!session) {
    return (
      <div className="flex-1 p-4">
        <Skeleton className="h-11 w-2/3 rounded-2xl" />
      </div>
    );
  }

  return (
    <Conversation
      key={session.id}
      {...props}
      endpoint={endpoint}
      session={session}
      onFirstMessage={() => storageKey && writeStored(storageKey, session.id)}
      onReset={() => {
        if (storageKey) writeStored(storageKey, null);
        setSession(newSession());
      }}
    />
  );
}

const textOf = (message: UIMessage) =>
  message.parts.map((part) => (part.type === "text" ? part.text : "")).join("");

function Conversation({
  endpoint,
  agentName,
  organizationName,
  welcomeMessage,
  labels,
  session,
  onFirstMessage,
  onReset,
}: Omit<ChatProps, "storageKey"> & {
  session: Session;
  onFirstMessage: () => void;
  onReset: () => void;
}) {
  const [input, setInput] = useState("");
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const textarea = useRef<HTMLTextAreaElement>(null);

  const { messages, sendMessage, regenerate, status, error } = useChat({
    id: session.id,
    messages: session.messages,
    generateId: () => crypto.randomUUID(),
    transport: new DefaultChatTransport({
      api: endpoint,
      fetch: async (url, init) => {
        const response = await fetch(url, init);
        setRefusal(refusalOf(response));
        return response;
      },
      // The server keeps the history, so send only the new message.
      prepareSendMessagesRequest: ({ messages }) => {
        const last = messages.findLast(({ role }) => role === "user");
        return {
          body: {
            conversationId: session.id,
            messageId: last?.id,
            message: last ? textOf(last) : "",
          },
        };
      },
    }),
  });

  const isBusy = status === "submitted" || status === "streaming";
  const last = messages.at(-1);
  const isWaiting = isBusy && !(last?.role === "assistant" && textOf(last));

  // Follow the answer as it grows, unless the reader scrolled up.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on new content
  useEffect(() => {
    const element = scroller.current;
    if (element && stickToBottom.current) {
      element.scrollTop = element.scrollHeight;
    }
  }, [messages, status]);

  function submit(event?: FormEvent) {
    event?.preventDefault();
    const text = input.trim();
    if (!text || isBusy) return;
    if (messages.length === 0) onFirstMessage();
    stickToBottom.current = true;
    sendMessage({ text });
    setInput("");
    textarea.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter also confirms a word in Japanese or Chinese keyboards.
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <div className="min-w-0">
          <p className="truncate font-heading font-semibold">{agentName}</p>
          <p className="truncate text-muted-foreground text-sm">
            {organizationName}
          </p>
        </div>
        {messages.length > 0 && (
          <Button variant="ghost" onClick={onReset} disabled={isBusy}>
            <SquarePenIcon />
            {labels.newChat}
          </Button>
        )}
      </div>

      <div
        ref={scroller}
        role="log"
        onScroll={({ currentTarget: element }) => {
          stickToBottom.current =
            element.scrollHeight - element.scrollTop - element.clientHeight <
            60;
        }}
        className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4"
      >
        <MessageBubble
          author="assistant"
          text={welcomeMessage}
          labels={labels}
        />
        {messages.map((message) => {
          const text = textOf(message);
          if (!text || message.role === "system") return null;
          return (
            <MessageBubble
              key={message.id}
              author={message.role}
              text={text}
              labels={labels}
              streaming={status === "streaming" && message === last}
            />
          );
        })}
        {isWaiting && (
          <p className="animate-pulse text-muted-foreground text-sm">
            {labels.writing}
          </p>
        )}
        {error && (
          <div role="alert" className="space-y-2 text-sm">
            <p className="text-destructive">{labels[refusal ?? "error"]}</p>
            {(refusal === null || refusal === "tooMany") && (
              <Button variant="outline" size="sm" onClick={() => regenerate()}>
                {labels.retry}
              </Button>
            )}
          </div>
        )}
      </div>

      <form onSubmit={submit} className="border-t p-3">
        <div className="flex items-end gap-2">
          <Textarea
            ref={textarea}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder={labels.placeholder}
            aria-label={labels.placeholder}
            maxLength={MAX_MESSAGE_LENGTH}
            rows={1}
            dir="auto"
            className="max-h-36 min-h-10 resize-none"
          />
          <Button
            type="submit"
            size="icon"
            className="size-10"
            disabled={isBusy || !input.trim()}
            aria-label={labels.send}
          >
            <ArrowUpIcon />
          </Button>
        </div>
        <p className="mt-2 text-center text-muted-foreground text-xs">
          {labels.disclaimer}
        </p>
      </form>
    </div>
  );
}
