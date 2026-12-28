import type { NextRequest } from "next/server";
import { ApiError, handle } from "@/server/api";
import {
  findChargesByPayment,
  getCharge,
  MercadoPagoError,
} from "@/server/billing/mercado-pago";
import { syncSubscription } from "@/server/billing/subscriptions";
import { isValidSignature } from "@/server/billing/webhook-signature";
import { env } from "@/server/env";

export const maxDuration = 30;

/**
 * Notifications only say what changed. The data is read from Mercado Pago's
 * API, so they can arrive late, repeated or out of order.
 */
async function processNotification(type: string, id: string): Promise<void> {
  if (type === "subscription_preapproval") {
    await syncSubscription(id);
  } else if (type === "subscription_authorized_payment") {
    const charge = await getCharge(id);
    await syncSubscription(charge.subscriptionId, { charge });
  } else if (type === "payment") {
    // The only notification of a refund.
    for (const charge of await findChargesByPayment(id)) {
      await syncSubscription(charge.subscriptionId, { charge });
    }
  }
}

export function POST(request: NextRequest) {
  return handle(async () => {
    if (!isValidSignature(request, env.MERCADOPAGO_WEBHOOK_SECRET)) {
      throw new ApiError(401, "Firma inválida.");
    }
    const { searchParams } = request.nextUrl;
    const body = await request.json().catch(() => null);
    const type = searchParams.get("type") ?? body?.type;
    const id = searchParams.get("data.id");

    if (type && id) {
      try {
        await processNotification(type, id);
      } catch (error) {
        // Any other failure answers 500, and Mercado Pago sends it again.
        const isUnknown =
          error instanceof MercadoPagoError && error.status === 404;
        if (!isUnknown) throw error;
      }
    }
    return new Response(null, { status: 200 });
  });
}
