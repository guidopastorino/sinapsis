import "server-only";
import { z } from "zod";
import { PLANS } from "@/lib/plans";
import { env } from "../env";
import type { Charge } from "./charges";

const TIMEOUT_MS = 10_000;
/** Largest page the search of charges accepts. */
const PAGE_SIZE = 15;

export class MercadoPagoError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(`Mercado Pago answered ${status}: ${message}`);
  }
}

const subscriptionSchema = z.object({
  id: z.string(),
  status: z.enum(["pending", "authorized", "paused", "cancelled"]),
  preapproval_plan_id: z.string().nullish(),
});

const planSchema = z.object({ id: z.string(), init_point: z.url() });

const chargeSchema = z
  .object({
    id: z.coerce.string(),
    preapproval_id: z.string(),
    date_created: z.string(),
    debit_date: z.string().nullish(),
    payment: z.object({ status: z.string().nullish() }).nullish(),
  })
  .transform(
    ({ id, preapproval_id, date_created, debit_date, payment }): Charge => ({
      id,
      subscriptionId: preapproval_id,
      date: new Date(debit_date ?? date_created),
      // A dispute does not take the money back until it is decided.
      isPaid: ["approved", "in_mediation"].includes(payment?.status ?? ""),
    }),
  );

/** For about a minute after a payment, its charge is listed without an id. */
const unfinishedChargeSchema = z
  .object({ id: z.null().optional() })
  .transform(() => null);

const chargePageSchema = z.object({
  paging: z.object({ total: z.number() }),
  results: z.array(z.union([unfinishedChargeSchema, chargeSchema])),
});

async function call<T extends z.ZodType>(
  schema: T,
  path: string,
  { method = "GET", json }: { method?: string; json?: unknown } = {},
): Promise<z.infer<T>> {
  const response = await fetch(`https://api.mercadopago.com${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${env.MERCADOPAGO_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: json === undefined ? undefined : JSON.stringify(json),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new MercadoPagoError(
      response.status,
      String(body?.message ?? "no details"),
    );
  }
  const result = schema.safeParse(body);
  if (!result.success) {
    // Not a ZodError: the API would show it as a mistake of the user.
    throw new Error(
      `Unexpected answer from Mercado Pago to ${method} ${path}: ${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}

/**
 * Creates a plan with its own payment page. The subscription does not exist
 * until someone pays there, with the Mercado Pago account they prefer.
 */
export function createPlan(organizationId: string) {
  return call(planSchema, "/preapproval_plan", {
    method: "POST",
    json: {
      reason: `Sinapsis ${PLANS.pro.name}`,
      external_reference: organizationId,
      auto_recurring: {
        frequency: 1,
        frequency_type: "months",
        transaction_amount: PLANS.pro.price,
        currency_id: "ARS",
      },
      back_url: new URL("/api/billing/return", env.NEXT_PUBLIC_APP_URL).href,
    },
  });
}

/** Closes the payment page. The subscriptions made with it stay active. */
export const closePlan = (id: string) =>
  call(
    z.object({ id: z.string() }),
    `/preapproval_plan/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      json: { status: "cancelled" },
    },
  );

export async function listPlanSubscriptions(planId: string) {
  const query = new URLSearchParams({ preapproval_plan_id: planId });
  const { results } = await call(
    z.object({ results: z.array(subscriptionSchema) }),
    `/preapproval/search?${query}`,
  );
  return results;
}

export const getSubscription = (id: string) =>
  call(subscriptionSchema, `/preapproval/${encodeURIComponent(id)}`);

/** Stops future charges for good. */
export const cancelSubscription = (id: string) =>
  call(subscriptionSchema, `/preapproval/${encodeURIComponent(id)}`, {
    method: "PUT",
    json: { status: "cancelled" },
  });

export const getCharge = (id: string) =>
  call(chargeSchema, `/authorized_payments/${encodeURIComponent(id)}`);

async function searchCharges(filter: Record<string, string>) {
  const charges: Charge[] = [];
  let offset = 0;
  for (;;) {
    const query = new URLSearchParams({
      ...filter,
      limit: String(PAGE_SIZE),
      offset: String(offset),
    });
    const { paging, results } = await call(
      chargePageSchema,
      `/authorized_payments/search?${query}`,
    );
    charges.push(...results.filter((charge) => charge !== null));
    offset += results.length;
    if (results.length === 0 || offset >= paging.total) return charges;
  }
}

export const listCharges = (subscriptionId: string) =>
  searchCharges({ preapproval_id: subscriptionId });

export const findChargesByPayment = (paymentId: string) =>
  searchCharges({ payment_id: paymentId });
