import "server-only";
import { PLANS } from "@/lib/plans";
import type { Billing, SubscriptionState } from "@/lib/types";
import {
  getLiveSubscriptions,
  refreshCheckout,
  refreshSubscription,
  type Subscription,
} from "./subscriptions";
import { getPlanPeriod, getUsage } from "./usage";

/** The page asks every few seconds while it waits for a payment. */
const WAITING_MAX_AGE_MS = 4_000;
const PAID_MAX_AGE_MS = 60 * 60 * 1000;

const isPaidUp = ({ periodEnd }: Subscription) =>
  periodEnd !== null && periodEnd > new Date();

function stateOf(live: Subscription): SubscriptionState {
  if (live.status === "paused") return "paused";
  if (isPaidUp(live)) return "active";
  return live.periodEnd ? "overdue" : "activating";
}

export async function getBilling(organizationId: string): Promise<Billing> {
  await refreshCheckout(organizationId, WAITING_MAX_AGE_MS).catch((error) =>
    console.error("Checkout refresh failed:", error),
  );
  const [known] = await getLiveSubscriptions(organizationId);
  if (known) {
    await refreshSubscription(
      known.id,
      isPaidUp(known) ? PAID_MAX_AGE_MS : WAITING_MAX_AGE_MS,
    );
  }

  const [[live], period] = await Promise.all([
    getLiveSubscriptions(organizationId),
    getPlanPeriod(organizationId),
  ]);
  const { responses, testResponses } = await getUsage(organizationId, period);
  const plan = PLANS[period.plan];
  return {
    plan: period.plan,
    periodEnd: period.end.toISOString(),
    responses: { used: responses, limit: plan.responses },
    testResponses:
      plan.testResponses === null
        ? null
        : { used: testResponses, limit: plan.testResponses },
    subscription: live ? { state: stateOf(live), amount: live.amount } : null,
  };
}
