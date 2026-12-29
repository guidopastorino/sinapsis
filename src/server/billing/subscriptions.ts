import "server-only";
import { and, desc, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { checkout, organization, subscription } from "@/db/schema";
import { PLANS } from "@/lib/plans";
import { ApiError } from "../api";
import { type Charge, latestPaidCharge } from "./charges";
import * as mercadoPago from "./mercado-pago";
import { addMonth } from "./period";

export type Subscription = typeof subscription.$inferSelect;

type SyncOptions = {
  /** A charge Mercado Pago just told us about, maybe not in its search yet. */
  charge?: Charge;
  /** Does nothing if the row was compared more recently than this. */
  maxAgeMs?: number;
};

/** Closes a payment link, so nobody pays twice for the same company. */
async function closeCheckout(id: string): Promise<void> {
  const [row] = await db
    .select({ isOpen: checkout.isOpen })
    .from(checkout)
    .where(eq(checkout.id, id));
  if (!row?.isOpen) return;
  await mercadoPago.closePlan(id);
  await db.update(checkout).set({ isOpen: false }).where(eq(checkout.id, id));
}

/**
 * Saves a subscription the first time we hear of it, if it is one of ours.
 *
 * @returns The link it was paid with, when it is new.
 */
async function registerSubscription(id: string): Promise<string | null> {
  const [known] = await db
    .select({ id: subscription.id })
    .from(subscription)
    .where(eq(subscription.id, id));
  if (known) return null;

  const { status, preapproval_plan_id: planId } =
    await mercadoPago.getSubscription(id);
  // Pending: the customer has not finished paying.
  if (!planId || status === "pending") return null;
  const [origin] = await db
    .select()
    .from(checkout)
    .where(eq(checkout.id, planId));
  if (!origin) return null;

  const { organizationId, amount } = origin;
  await db
    .insert(subscription)
    .values({ id, organizationId, status, amount })
    .onConflictDoNothing();
  return planId;
}

/**
 * Copies a subscription's status and last paid month from Mercado Pago. It
 * always reads the current data, so running it twice or late is harmless.
 */
export async function syncSubscription(
  id: string,
  { charge, maxAgeMs = 0 }: SyncOptions = {},
): Promise<void> {
  const paidLink = await registerSubscription(id);
  await db.transaction(async (tx) => {
    // Simultaneous runs wait here, so old data never overwrites newer data.
    const [row] = await tx
      .select()
      .from(subscription)
      .where(eq(subscription.id, id))
      .for("update");
    if (!row) return;
    const age = Date.now() - row.syncedAt.getTime();
    if (maxAgeMs > 0 && age < maxAgeMs) return;

    const [remote, charges] = await Promise.all([
      mercadoPago.getSubscription(id),
      mercadoPago.listCharges(id),
    ]);
    const paid = latestPaidCharge(
      charge ? [...charges, charge] : charges,
      row.paidChargeId && row.periodStart
        ? { id: row.paidChargeId, date: row.periodStart }
        : null,
    );
    await tx
      .update(subscription)
      .set({
        status: remote.status,
        paidChargeId: paid?.id ?? null,
        periodStart: paid?.date ?? null,
        periodEnd: paid ? addMonth(paid.date) : null,
        syncedAt: new Date(),
      })
      .where(eq(subscription.id, id));
  });
  if (paidLink) await closeCheckout(paidLink);
}

/**
 * Like `syncSubscription`, for when Mercado Pago's notification has not arrived
 * or never will. If it fails, the data we have is still good to go on.
 */
export async function refreshSubscription(
  id: string,
  maxAgeMs: number,
): Promise<void> {
  try {
    await syncSubscription(id, { maxAgeMs });
  } catch (error) {
    console.error("Subscription refresh failed:", error);
    // Wait before the next attempt instead of repeating it on every message.
    await db
      .update(subscription)
      .set({ syncedAt: new Date() })
      .where(eq(subscription.id, id));
  }
}

/**
 * Looks for payments made with a company's open link and closes it if there is
 * one. This finds the payment even if no notification arrived.
 */
export async function refreshCheckout(
  organizationId: string,
  maxAgeMs = 0,
): Promise<void> {
  const open = await getOpenCheckout(organizationId);
  if (!open) return;
  const age = Date.now() - open.syncedAt.getTime();
  if (maxAgeMs > 0 && age < maxAgeMs) return;
  await db
    .update(checkout)
    .set({ syncedAt: new Date() })
    .where(eq(checkout.id, open.id));

  const found = await mercadoPago.listPlanSubscriptions(open.id);
  const paid = found.filter(({ status }) => status !== "pending");
  for (const { id } of paid) await syncSubscription(id);
  if (paid.length > 0) await closeCheckout(open.id);
}

async function getOpenCheckout(organizationId: string) {
  const [row] = await db
    .select()
    .from(checkout)
    .where(
      and(
        eq(checkout.organizationId, organizationId),
        eq(checkout.isOpen, true),
      ),
    )
    .orderBy(desc(checkout.createdAt))
    .limit(1);
  return row ?? null;
}

/** Subscriptions of a company that have not been cancelled, newest first. */
export function getLiveSubscriptions(
  organizationId: string,
): Promise<Subscription[]> {
  return db
    .select()
    .from(subscription)
    .where(
      and(
        eq(subscription.organizationId, organizationId),
        ne(subscription.status, "cancelled"),
      ),
    )
    .orderBy(desc(subscription.createdAt));
}

/** Current status in Mercado Pago. One it does not know cannot charge. */
async function remoteStatus(id: string): Promise<Subscription["status"]> {
  try {
    return (await mercadoPago.getSubscription(id)).status;
  } catch (error) {
    if (error instanceof mercadoPago.MercadoPagoError && error.status === 404) {
      return "cancelled";
    }
    throw error;
  }
}

async function cancelRow(id: string): Promise<void> {
  if ((await remoteStatus(id)) !== "cancelled") {
    await mercadoPago.cancelSubscription(id);
  }
  await db
    .update(subscription)
    .set({ status: "cancelled" })
    .where(eq(subscription.id, id));
}

/**
 * Prepares the payment of the Pro plan. Nothing is subscribed until the
 * customer pays.
 *
 * @returns The Mercado Pago page where the customer pays.
 */
export async function startCheckout(organizationId: string): Promise<string> {
  return db.transaction(async (tx) => {
    // Two clicks at once must not create two links.
    await tx
      .select({ id: organization.id })
      .from(organization)
      .where(eq(organization.id, organizationId))
      .for("no key update");

    // They may have paid in another tab a moment ago.
    await refreshCheckout(organizationId);
    for (const { id } of await getLiveSubscriptions(organizationId)) {
      if ((await remoteStatus(id)) === "authorized") {
        throw new ApiError(409, "Tu empresa ya tiene una suscripción.");
      }
      await cancelRow(id);
    }

    const open = await getOpenCheckout(organizationId);
    if (open?.amount === PLANS.pro.price) return open.url;
    if (open) await closeCheckout(open.id);

    const plan = await mercadoPago.createPlan(organizationId);
    await tx.insert(checkout).values({
      id: plan.id,
      organizationId,
      amount: PLANS.pro.price,
      url: plan.init_point,
    });
    return plan.init_point;
  });
}

/** Stops the renewals. What was paid can be used until its period ends. */
export async function stopSubscription(organizationId: string): Promise<void> {
  const live = await getLiveSubscriptions(organizationId);
  if (live.length === 0) {
    throw new ApiError(404, "No hay una suscripción para cancelar.");
  }
  for (const { id } of live) await cancelRow(id);
}
