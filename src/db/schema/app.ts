import {
  boolean,
  customType,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
  vector,
} from "drizzle-orm/pg-core";
import type { AgentLanguage } from "../../lib/languages";
import { organization } from "./auth";

/** Output size of Amazon Titan Text Embeddings V2. */
export const EMBEDDING_DIMENSIONS = 1024 as const;

const bytea = customType<{ data: Buffer }>({
  dataType: () => "bytea",
});

const createdAt = timestamp("created_at", { withTimezone: true })
  .defaultNow()
  .notNull();

const updatedAt = timestamp("updated_at", { withTimezone: true })
  .defaultNow()
  .$onUpdate(() => new Date())
  .notNull();

export const agentStatus = pgEnum("agent_status", [
  "draft",
  "published",
  "paused",
]);

export const agentTone = pgEnum("agent_tone", [
  "friendly",
  "professional",
  "concise",
]);

/** One agent per organization in the MVP, enforced by the unique column. */
export const agent = pgTable("agent", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: text("organization_id")
    .notNull()
    .unique()
    .references(() => organization.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  welcomeMessage: text("welcome_message").notNull(),
  /**
   * Main language of the business. Only a fallback: the agent answers in the
   * language each customer writes in.
   */
  language: text("language").$type<AgentLanguage>().default("es").notNull(),
  tone: agentTone("tone").default("friendly").notNull(),
  instructions: text("instructions").default("").notNull(),
  status: agentStatus("status").default("draft").notNull(),
  createdAt,
  updatedAt,
});

export const documentStatus = pgEnum("document_status", [
  "pending",
  "processing",
  "ready",
  "error",
]);

export const document = pgTable(
  "document",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    kind: text("kind").$type<"pdf" | "txt">().notNull(),
    size: integer("size").notNull(),
    status: documentStatus("status").default("pending").notNull(),
    error: text("error"),
    /** Original file, kept only until it is processed so it can be retried. */
    content: bytea("content"),
    createdAt,
    updatedAt,
  },
  (table) => [
    index("document_organization_created_idx").on(
      table.organizationId,
      table.createdAt,
    ),
  ],
);

export const documentChunk = pgTable(
  "document_chunk",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    documentId: uuid("document_id")
      .notNull()
      .references(() => document.id, { onDelete: "cascade" }),
    /** Denormalized so that every search is scoped to one organization. */
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    content: text("content").notNull(),
    embedding: vector("embedding", {
      dimensions: EMBEDDING_DIMENSIONS,
    }).notNull(),
  },
  (table) => [
    // No HNSW index on purpose: searches always filter by organization, and an
    // exact scan of one organization's chunks is fast and never misses results,
    // while an approximate index shared by all tenants can.
    index("document_chunk_organization_idx").on(table.organizationId),
    unique("document_chunk_position_unique").on(
      table.documentId,
      table.position,
    ),
  ],
);

export const conversation = pgTable(
  "conversation",
  {
    /**
     * Random v4 UUID created by the customer's browser. It is the only thing
     * that gives access to the conversation, so it must stay unguessable.
     */
    id: uuid("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    /** Test chats from the dashboard, hidden from the conversation history. */
    isPreview: boolean("is_preview").default(false).notNull(),
    createdAt,
    updatedAt,
  },
  (table) => [
    index("conversation_organization_updated_idx").on(
      table.organizationId,
      table.isPreview,
      table.updatedAt,
    ),
  ],
);

export const messageRole = pgEnum("message_role", ["user", "assistant"]);

export const message = pgTable(
  "message",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversation.id, { onDelete: "cascade" }),
    role: messageRole("role").notNull(),
    content: text("content").notNull(),
    createdAt,
  },
  (table) => [
    index("message_conversation_created_idx").on(
      table.conversationId,
      table.createdAt,
    ),
  ],
);
