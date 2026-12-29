import "server-only";
import {
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
} from "ai";
import { and, desc, eq, ne } from "drizzle-orm";
import { after } from "next/server";
import { db } from "@/db";
import { conversation, message } from "@/db/schema";
import { AGENT_LANGUAGES } from "@/lib/languages";
import type { AgentProfile } from "../agents";
import { chatModel } from "../ai/models";
import { ApiError } from "../api";
import { takeResponse } from "../billing/usage";
import { searchKnowledge } from "../knowledge/search";
import { resolveLanguage } from "./language";
import { planSearch } from "./plan-search";
import { buildInstructions, wrapCustomerMessage } from "./prompt";

const HISTORY_LENGTH = 10;

type HistoryMessage = { role: "user" | "assistant"; content: string };

type ReplyInput = {
  agent: AgentProfile;
  conversationId: string;
  messageId: string;
  text: string;
  isPreview: boolean;
};

/** Saves the customer's message and returns the previous ones, oldest first. */
async function saveCustomerMessage(
  input: ReplyInput,
): Promise<HistoryMessage[]> {
  const { agent, conversationId, messageId, text, isPreview } = input;

  await db
    .insert(conversation)
    .values({
      id: conversationId,
      organizationId: agent.organizationId,
      isPreview,
    })
    .onConflictDoNothing();

  // The id comes from the browser: it must belong to this company's chat.
  const [owned] = await db
    .update(conversation)
    .set({ updatedAt: new Date() })
    .where(
      and(
        eq(conversation.id, conversationId),
        eq(conversation.organizationId, agent.organizationId),
        eq(conversation.isPreview, isPreview),
      ),
    )
    .returning({ id: conversation.id });
  if (!owned) throw new ApiError(404, "No encontramos esta conversación.");

  // A retry after a failed answer sends the same id again.
  await db
    .insert(message)
    .values({ id: messageId, conversationId, role: "user", content: text })
    .onConflictDoNothing();

  const previous = await db
    .select({ role: message.role, content: message.content })
    .from(message)
    .where(
      and(
        eq(message.conversationId, conversationId),
        ne(message.id, messageId),
      ),
    )
    .orderBy(desc(message.createdAt))
    .limit(HISTORY_LENGTH);
  return previous.reverse();
}

/**
 * Answers a customer message using only the documents of the agent's company.
 * Each answer counts towards the company's plan, unless it could not be given.
 */
export async function replyToMessage(input: ReplyInput): Promise<Response> {
  const giveBack = await takeResponse(input.agent.organizationId, {
    isTest: input.isPreview,
  });
  try {
    return await generateReply(input, giveBack);
  } catch (error) {
    await giveBack();
    throw error;
  }
}

async function generateReply(
  input: ReplyInput,
  giveBack: () => Promise<void>,
): Promise<Response> {
  const { agent, conversationId, text } = input;
  const history = await saveCustomerMessage(input);

  const mainLanguage = AGENT_LANGUAGES[agent.language].english;
  const previousQuestions = history
    .filter(({ role }) => role === "user")
    .map(({ content }) => content)
    .reverse();
  const [language, fragments] = await Promise.all([
    resolveLanguage([text, ...previousQuestions], mainLanguage),
    planSearch(history, text, mainLanguage).then((plan) =>
      searchKnowledge(agent.organizationId, {
        ...plan,
        language: agent.language,
      }),
    ),
  ]);

  let wasAnswered = false;
  const result = streamText({
    model: chatModel,
    temperature: 0.2,
    maxOutputTokens: 800,
    instructions: buildInstructions({
      agentName: agent.name,
      organizationName: agent.organizationName,
      tone: agent.tone,
      instructions: agent.instructions,
      language,
      fragments,
    }),
    messages: [
      ...history,
      {
        role: "user",
        content: wrapCustomerMessage(text, {
          language,
          hasKnowledge: fragments.length > 0,
        }),
      },
    ],
    onEnd: async ({ text: answer }) => {
      if (!answer.trim()) return;
      wasAnswered = true;
      await db
        .insert(message)
        .values({ conversationId, role: "assistant", content: answer });
    },
  });

  // Finish and save the answer even if the customer closes the page.
  after(async () => {
    await result.consumeStream();
    if (!wasAnswered) await giveBack();
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      onError: (error) => {
        console.error("Answer generation failed:", error);
        return "No pudimos generar la respuesta. Inténtalo de nuevo.";
      },
    }),
  });
}
