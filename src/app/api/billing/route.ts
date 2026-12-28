import { payerSchema } from "@/lib/schemas";
import { ApiError, handlePrivate, readJson } from "@/server/api";
import { getBilling } from "@/server/billing/overview";
import {
  startSubscription,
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

/** Starts a subscription and returns the page to pay it. */
export function POST(request: Request) {
  return handlePrivate(async (workspace) => {
    requireOwner(workspace);
    const { payerEmail } = await readJson(request, payerSchema);
    return Response.json(
      { checkoutUrl: await startSubscription(workspace.id, payerEmail) },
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
