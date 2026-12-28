import type { PlanId } from "@/lib/plans";

export type SubscriptionStatus =
  | "pending"
  | "authorized"
  | "paused"
  | "cancelled";

export type PaidPeriod = {
  status: SubscriptionStatus;
  periodStart: Date | null;
  periodEnd: Date | null;
};

export type PlanPeriod = { plan: PlanId; start: Date; end: Date };

/**
 * Time a subscription keeps working while its renewal is charged. Mercado Pago
 * may charge some hours late, and it tries again when a card is rejected.
 */
const RENEWAL_GRACE_MS = 3 * 24 * 60 * 60 * 1000;

/** A first charge is ready in about a minute, and the customer is waiting. */
const FIRST_CHARGE_CHECK_MS = 60 * 1000;
const RENEWAL_CHECK_MS = 60 * 60 * 1000;

/** Argentina has no daylight saving time. */
const ARGENTINA_OFFSET_MS = 3 * 60 * 60 * 1000;

/** Same day of the next month, or its last day if it is shorter. */
export function addMonth(date: Date): Date {
  const next = new Date(date);
  next.setUTCMonth(next.getUTCMonth() + 1);
  // January 31 overflows into March: go back to the last day of February.
  if (next.getUTCDate() !== date.getUTCDate()) next.setUTCDate(0);
  return next;
}

/** Calendar month in Argentina, which is the period of the free plan. */
function calendarMonth(now: Date): { start: Date; end: Date } {
  const local = new Date(now.getTime() - ARGENTINA_OFFSET_MS);
  const monthStart = (offset: number) =>
    new Date(
      Date.UTC(local.getUTCFullYear(), local.getUTCMonth() + offset) +
        ARGENTINA_OFFSET_MS,
    );
  return { start: monthStart(0), end: monthStart(1) };
}

function isActive({ status, periodEnd }: PaidPeriod, now: Date): boolean {
  if (!periodEnd) return false;
  // Once cancelled or paused there is no renewal to wait for.
  const grace = status === "authorized" ? RENEWAL_GRACE_MS : 0;
  return now.getTime() < periodEnd.getTime() + grace;
}

/**
 * How often to look for a charge that nobody has told us about, or null if none
 * is expected now.
 */
export function chargeCheckInterval(
  { status, periodEnd }: PaidPeriod,
  now: Date,
): number | null {
  if (status !== "authorized") return null;
  if (!periodEnd) return FIRST_CHARGE_CHECK_MS;
  return periodEnd < now ? RENEWAL_CHECK_MS : null;
}

/** Plan of a company now, and the period its answers are counted in. */
export function resolvePlanPeriod(
  subscriptions: PaidPeriod[],
  now: Date,
): PlanPeriod {
  let current: PlanPeriod | null = null;
  for (const item of subscriptions) {
    const { periodStart: start, periodEnd: end } = item;
    if (!start || !end || !isActive(item, now)) continue;
    if (!current || end > current.end) current = { plan: "pro", start, end };
  }
  return current ?? { plan: "free", ...calendarMonth(now) };
}
