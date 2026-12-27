export const AGENT_LANGUAGES = {
  es: { label: "Español", english: "Spanish" },
  en: { label: "Inglés", english: "English" },
  pt: { label: "Portugués", english: "Portuguese" },
  fr: { label: "Francés", english: "French" },
  it: { label: "Italiano", english: "Italian" },
  de: { label: "Alemán", english: "German" },
} as const;

export type AgentLanguage = keyof typeof AGENT_LANGUAGES;

export const AGENT_LANGUAGE_CODES = Object.keys(AGENT_LANGUAGES) as [
  AgentLanguage,
  ...AgentLanguage[],
];
