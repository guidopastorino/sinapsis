import { ApiError, handlePrivate } from "@/server/api";
import { getBilling } from "@/server/billing/overview";
import {
  startCheckout,
  stopSubscription,
} from "@/server/billing/subscriptions";
import type { Workspace } from "@/server/workspace";

export const maxDuration = 60;

function requireOwner({ role }: Workspace) {
  if (role !== "owner") {
    throw new ApiError(403, "Solo el propietario puede cambiar el plan.");
  }
}

export function GET() {
  return handlePrivate(async (workspace) =>
    Response.json(await getBilling(workspace.id)),
  );
}

/** Returns the page to pay the Pro plan. */
export function POST() {
  return handlePrivate(async (workspace) => {
    requireOwner(workspace);
    return Response.json(
      { checkoutUrl: await startCheckout(workspace.id) },
      { status: 201 },
    );
  });
}

/** Cancels the renewal of the subscription. */
export function DELETE() {
  return handlePrivate(async (workspace) => {
    requireOwner(workspace);
    await stopSubscription(workspace.id);
    return Response.json(await getBilling(workspace.id));
  });
}
