import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { api } from "./api-client";
import type {
  AgentInfo,
  Billing,
  ConversationDetail,
  ConversationPage,
  DocumentItem,
  Overview,
  WorkspaceInfo,
} from "./types";

export const overviewQuery = queryOptions({
  queryKey: ["overview"],
  queryFn: () => api<Overview>("/api/overview"),
});

export const workspaceQuery = queryOptions({
  queryKey: ["organization"],
  queryFn: () => api<WorkspaceInfo>("/api/organization"),
});

export const agentQuery = queryOptions({
  queryKey: ["agent"],
  queryFn: () => api<AgentInfo>("/api/agent"),
});

export const billingQuery = queryOptions({
  queryKey: ["billing"],
  queryFn: () => api<Billing>("/api/billing"),
  // Follow a payment until Mercado Pago confirms it.
  refetchInterval: ({ state }) => {
    const subscription = state.data?.subscription?.state;
    return subscription === "pending" || subscription === "activating"
      ? 5000
      : false;
  },
});

export const documentsQuery = queryOptions({
  queryKey: ["documents"],
  queryFn: () => api<DocumentItem[]>("/api/documents"),
  // Follow the processing of new documents until all of them finish.
  refetchInterval: ({ state }) =>
    state.data?.some(
      ({ status }) => status === "pending" || status === "processing",
    )
      ? 2000
      : false,
});

export const conversationsQuery = (page: number) =>
  queryOptions({
    queryKey: ["conversations", page],
    queryFn: () => api<ConversationPage>(`/api/conversations?page=${page}`),
    placeholderData: keepPreviousData,
  });

export const conversationQuery = (id: string) =>
  queryOptions({
    queryKey: ["conversation", id],
    queryFn: () => api<ConversationDetail>(`/api/conversations/${id}`),
  });
