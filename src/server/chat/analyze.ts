import "server-only";
import { generateText, type ModelMessage, Output } from "ai";
import { z } from "zod";
import { chatModel } from "../ai/models";

const analysisSchema = z.object({
  language: z
    .string()
    .describe("English name of the language of the last customer message"),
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

export type MessageAnalysis = {
  language: string;
  searchQueries: string[];
  keywords: string;
};

/**
 * Prepares the last customer message for the search and the answer. A follow-up
 * like "and how much is it?" only finds something once it is rewritten with its
 * context, and naming the language explicitly is what makes the model answer in
 * it even when the documents are written in another one. The question is also
 * translated to the company's language because searching across languages is
 * much less precise.
 */
export async function analyzeMessage(
  history: ModelMessage[],
  message: string,
  defaultLanguage: string,
): Promise<MessageAnalysis> {
  const fallback = {
    language: defaultLanguage,
    searchQueries: [message],
    keywords: message,
  };
  const transcript = history
    .slice(-6)
    .map(({ role, content }) => `${role}: ${content}`)
    .join("\n");

  try {
    const { output } = await generateText({
      model: chatModel,
      temperature: 0,
      maxOutputTokens: 1500,
      output: Output.object({ schema: analysisSchema }),
      instructions: `You prepare customer messages for a search engine. You never answer them.

language: the language of LAST_MESSAGE, as its English name ("Spanish", "English", "Portuguese"...). Judge only the words of LAST_MESSAGE, even if the conversation was in another language. Only when LAST_MESSAGE has no recognizable language (a number, a product name, an emoji, "ok"), use the language of the previous user messages, or ${defaultLanguage} if there are none.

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
      // This name goes into the prompt, so accept nothing but a plain name.
      language: /^[\p{L}][\p{L} ()-]{1,39}$/u.test(output.language)
        ? output.language
        : defaultLanguage,
      searchQueries: [
        output.searchQuery.trim() || message,
        output.translatedQuery.trim() || message,
      ],
      keywords: output.keywords.trim(),
    };
  } catch (error) {
    // The chat still works without this step, only less precisely.
    console.error("Message analysis failed:", error);
    return fallback;
  }
}
