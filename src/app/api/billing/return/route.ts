import { type NextRequest, NextResponse } from "next/server";
import {
  refreshCheckout,
  syncSubscription,
} from "@/server/billing/subscriptions";
import { env } from "@/server/env";
import { getWorkspace } from "@/server/workspace";

export const maxDuration = 30;

/**
 * Mercado Pago sends the customer here after paying. Usually this is before its
 * notifications arrive, so the payment is looked up to show the plan at once.
 */
export async function GET(request: NextRequest) {
  const workspace = await getWorkspace();
  if (workspace) {
    const id = request.nextUrl.searchParams.get("preapproval_id");
    try {
      if (id) await syncSubscription(id);
      await refreshCheckout(workspace.id);
    } catch (error) {
      // The notifications and the plan page will find it.
      console.error("Payment lookup failed:", error);
    }
  }
  return NextResponse.redirect(
    new URL("/dashboard/plan", env.NEXT_PUBLIC_APP_URL),
  );
}
