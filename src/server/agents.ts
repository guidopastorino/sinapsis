import "server-only";
import { eq } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/db";
import { agent, organization } from "@/db/schema";

const agentColumns = {
  name: agent.name,
  welcomeMessage: agent.welcomeMessage,
  language: agent.language,
  tone: agent.tone,
  instructions: agent.instructions,
  status: agent.status,
};

const columns = {
  organizationId: organization.id,
  organizationName: organization.name,
  ...agentColumns,
};

export type AgentProfile = NonNullable<
  Awaited<ReturnType<typeof getAgentByOrganization>>
>;

export async function getAgentByOrganization(organizationId: string) {
  const [row] = await db
    .select(columns)
    .from(agent)
    .innerJoin(organization, eq(organization.id, agent.organizationId))
    .where(eq(agent.organizationId, organizationId));
  return row ?? null;
}

/** The agent behind a public link, or null unless it is published. */
export const getPublishedAgent = cache(async (slug: string) => {
  const [row] = await db
    .select(columns)
    .from(agent)
    .innerJoin(organization, eq(organization.id, agent.organizationId))
    .where(eq(organization.slug, slug));
  return row?.status === "published" ? row : null;
});

export { agentColumns };
