import "server-only";
import { generateText, Output } from "ai";
import { z } from "zod";
import { chatModel } from "../ai/models";

const planSchema = z.object({
  searchQuery: z
    .string()
    .describe("Standalone question, in the same language as that message"),
  translatedQuery: z
    .string()
    .describe("searchQuery translated to the language of the documents"),
  keywords: z
    .string()
    .describe("Search words and synonyms, in the language of the documents"),
});

export type SearchPlan = { queries: string[]; keywords: string };

/**
 * Turns the last customer message into a search. A follow-up like "and how much
 * is it?" only finds something once it is rewritten with its context, and it is
 * also translated to the company's language because searching across languages
 * is much less precise.
 */
export async function planSearch(
  history: { role: string; content: string }[],
  message: string,
  defaultLanguage: string,
): Promise<SearchPlan> {
  const fallback = { queries: [message], keywords: message };
  const transcript = history
    .slice(-6)
    .map(({ role, content }) => `${role}: ${content}`)
    .join("\n");

  try {
    const { output } = await generateText({
      model: chatModel,
      temperature: 0,
      maxOutputTokens: 1500,
      output: Output.object({ schema: planSchema }),
      instructions: `You prepare customer messages for a search engine. You never answer them.

searchQuery: LAST_MESSAGE rewritten as one standalone question, in the same language, adding from the conversation only what is needed to understand it. If it is already standalone, copy it unchanged. Never add facts or answers.

translatedQuery: searchQuery translated to ${defaultLanguage}, the language of the documents. If it is already in ${defaultLanguage}, copy it unchanged.

keywords: 5 to 10 single words in ${defaultLanguage} that a document answering the question would contain: its key nouns and verbs, plus synonyms and words of the same family (for "can I return it": return, returns, refund, exchange, days). No full sentences and no generic words like "company" or "product".`,
      prompt: `<conversation>
${transcript || "(empty)"}
</conversation>

<LAST_MESSAGE>
${message}
</LAST_MESSAGE>`,
    });

    return {
      queries: [
        output.searchQuery.trim() || message,
        output.translatedQuery.trim() || message,
      ],
      keywords: output.keywords.trim(),
    };
  } catch (error) {
    // The chat still works without this step, only less precisely.
    console.error("Search planning failed:", error);
    return fallback;
  }
}
