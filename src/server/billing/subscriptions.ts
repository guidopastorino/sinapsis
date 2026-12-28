import "server-only";
import { and, desc, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { organization, subscription } from "@/db/schema";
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

/**
 * Copies a subscription's status and last paid month from Mercado Pago. It
 * always reads the current data, so running it twice or late is harmless.
 */
export async function syncSubscription(
  id: string,
  { charge, maxAgeMs = 0 }: SyncOptions = {},
): Promise<void> {
  await db.transaction(async (tx) => {
    // Simultaneous runs wait here, so old data never overwrites newer data.
    const [row] = await tx
      .select()
      .from(subscription)
      .where(eq(subscription.id, id))
      .for("update");
    if (!row || Date.now() - row.syncedAt.getTime() < maxAgeMs) return;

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

/** Newest subscription of a company that has not been cancelled. */
export async function getLiveSubscription(
  organizationId: string,
): Promise<Subscription | null> {
  const [row] = await db
    .select()
    .from(subscription)
    .where(
      and(
        eq(subscription.organizationId, organizationId),
        ne(subscription.status, "cancelled"),
      ),
    )
    .orderBy(desc(subscription.createdAt))
    .limit(1);
  return row ?? null;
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
 * Prepares a subscription to the Pro plan.
 *
 * @returns The Mercado Pago page where the customer pays.
 */
export async function startSubscription(
  organizationId: string,
  payerEmail: string,
): Promise<string> {
  return db.transaction(async (tx) => {
    // Two clicks at once must not create two subscriptions.
    await tx
      .select({ id: organization.id })
      .from(organization)
      .where(eq(organization.id, organizationId))
      .for("no key update");

    const live = await getLiveSubscription(organizationId);
    if (live) {
      const status = await remoteStatus(live.id);
      if (status === "authorized") {
        throw new ApiError(409, "Tu empresa ya tiene una suscripción.");
      }
      const canContinue =
        status === "pending" &&
        live.payerEmail === payerEmail &&
        live.amount === PLANS.pro.price;
      if (canContinue) return live.checkoutUrl;
      await cancelRow(live.id);
    }

    const created = await mercadoPago
      .createSubscription({ organizationId, payerEmail })
      .catch((error) => {
        if (
          error instanceof mercadoPago.MercadoPagoError &&
          error.status === 400
        ) {
          console.error("Subscription rejected:", error.message);
          throw new ApiError(
            400,
            "Mercado Pago no aceptó los datos. Revisa que sea el email de tu cuenta de Mercado Pago.",
          );
        }
        throw error;
      });
    await tx.insert(subscription).values({
      id: created.id,
      organizationId,
      status: created.status,
      payerEmail,
      amount: PLANS.pro.price,
      checkoutUrl: created.init_point,
    });
    return created.init_point;
  });
}

/** Stops the renewals. What was paid can be used until its period ends. */
export async function stopSubscription(organizationId: string): Promise<void> {
  const live = await getLiveSubscription(organizationId);
  if (!live) throw new ApiError(404, "No hay una suscripción para cancelar.");
  await cancelRow(live.id);
}
