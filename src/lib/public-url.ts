/** Address customers open to talk to a company's agent. */
export function publicChatUrl(slug: string): string {
  const base = (process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "");
  return `${base}/chat/${slug}`;
}
