import "server-only";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { organization } from "better-auth/plugins";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { organizationSchema } from "@/lib/schemas";
import { env } from "./env";

/** Applies our own name and slug rules to every way of saving a company. */
function assertValidOrganization(data: { name?: string; slug?: string }) {
  const result = organizationSchema.partial().safeParse(data);
  if (!result.success) {
    throw new APIError("BAD_REQUEST", {
      message: result.error.issues[0].message,
    });
  }
}

export const auth = betterAuth({
  appName: "Sinapsis",
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  plugins: [
    organization({
      creatorRole: "owner",
      // The MVP has one workspace per owner.
      organizationLimit: 1,
      disableOrganizationDeletion: true,
      organizationHooks: {
        beforeCreateOrganization: async ({ organization }) =>
          assertValidOrganization(organization),
        beforeUpdateOrganization: async ({ organization }) =>
          assertValidOrganization(organization),
        // Every company starts with its agent as a draft.
        afterCreateOrganization: async ({ organization }) => {
          await db
            .insert(schema.agent)
            .values({
              organizationId: organization.id,
              name: `Asistente de ${organization.name}`.slice(0, 60),
              welcomeMessage: `¡Hola! Soy el asistente virtual de ${organization.name}. ¿En qué puedo ayudarte?`,
            })
            .onConflictDoNothing();
        },
      },
    }),
  ],
});
