import "server-only";
import { asc, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { cache } from "react";
import { db } from "@/db";
import { member, organization } from "@/db/schema";
import { auth } from "./auth";

export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);

/**
 * Company the signed-in user works in, resolved from their membership. Every
 * private query must take its organization id from here, never from the client.
 */
export const getWorkspace = cache(async () => {
  const session = await getSession();
  if (!session) return null;

  const [row] = await db
    .select({
      id: organization.id,
      name: organization.name,
      slug: organization.slug,
      role: member.role,
    })
    .from(member)
    .innerJoin(organization, eq(organization.id, member.organizationId))
    .where(eq(member.userId, session.user.id))
    .orderBy(asc(member.createdAt))
    .limit(1);

  return row ?? null;
});

export type Workspace = NonNullable<Awaited<ReturnType<typeof getWorkspace>>>;
