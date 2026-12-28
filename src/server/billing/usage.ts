import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { subscription, usage } from "@/db/schema";
import { PLANS } from "@/lib/plans";
import { ApiError } from "../api";
import { type PlanPeriod, resolvePlanPeriod } from "./period";

export async function getPlanPeriod(
  organizationId: string,
): Promise<PlanPeriod> {
  const subscriptions = await db
    .select({
      status: subscription.status,
      periodStart: subscription.periodStart,
      periodEnd: subscription.periodEnd,
    })
    .from(subscription)
    .where(eq(subscription.organizationId, organizationId));
  return resolvePlanPeriod(subscriptions, new Date());
}

const inPeriod = (organizationId: string, { start }: PlanPeriod) =>
  and(eq(usage.organizationId, organizationId), eq(usage.periodStart, start));

export async function getUsage(organizationId: string, period: PlanPeriod) {
  const [row] = await db
    .select({
      responses: usage.responses,
      testResponses: usage.testResponses,
    })
    .from(usage)
    .where(inPeriod(organizationId, period));
  return row ?? { responses: 0, testResponses: 0 };
}

/**
 * Takes one answer from the company's plan before calling the AI, or throws if
 * none is left. A single statement checks and counts, so simultaneous messages
 * cannot go over the limit.
 *
 * @returns A function that gives the answer back if it could not be generated.
 */
export async function takeResponse(
  organizationId: string,
  { isTest }: { isTest: boolean },
): Promise<() => Promise<void>> {
  const period = await getPlanPeriod(organizationId);
  const { responses, testResponses } = PLANS[period.plan];
  const [counter, limit] =
    isTest && testResponses !== null
      ? (["testResponses", testResponses] as const)
      : (["responses", responses] as const);
  const column = usage[counter];

  const taken = await db
    .insert(usage)
    .values({ organizationId, periodStart: period.start, [counter]: 1 })
    .onConflictDoUpdate({
      target: [usage.organizationId, usage.periodStart],
      set: { [counter]: sql`${column} + 1` },
      setWhere: sql`${column} < ${limit}`,
    })
    .returning({ count: column });
  if (taken.length === 0) {
    throw new ApiError(402, "No quedan respuestas en el plan de este mes.");
  }

  return async () => {
    await db
      .update(usage)
      .set({ [counter]: sql`greatest(${column} - 1, 0)` })
      .where(inPeriod(organizationId, period));
  };
}
