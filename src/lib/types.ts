import type { AgentSettings, AgentStatus } from "./schemas";

/** Shapes returned by the API, shared with the client. Dates are ISO strings. */

export type WorkspaceInfo = {
  id: string;
  name: string;
  slug: string;
  role: string;
};

export type AgentInfo = AgentSettings & { status: AgentStatus };

export type DocumentStatus = "pending" | "processing" | "ready" | "error";

export type DocumentItem = {
  id: string;
  name: string;
  kind: "pdf" | "txt";
  size: number;
  status: DocumentStatus;
  error: string | null;
  createdAt: string;
};

export type ConversationItem = {
  id: string;
  createdAt: string;
  updatedAt: string;
  firstMessage: string;
  messageCount: number;
};

export type ConversationPage = {
  items: ConversationItem[];
  total: number;
  page: number;
  pageCount: number;
};

export type MessageItem = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

export type ConversationDetail = {
  id: string;
  createdAt: string;
  messages: MessageItem[];
};

export type Overview = {
  organization: { name: string; slug: string };
  agent: { name: string; status: AgentStatus };
  readyDocuments: number;
  conversations: number;
  recentConversations: ConversationItem[];
};
