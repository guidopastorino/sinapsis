import { afterEach, describe, expect, it, vi } from "vitest";
import { ZodError } from "zod";

vi.mock("server-only", () => ({}));
vi.mock("../env", () => ({
  env: {
    MERCADOPAGO_ACCESS_TOKEN: "token",
    NEXT_PUBLIC_APP_URL: "https://example.com",
  },
}));

const { cancelSubscription, createSubscription, getSubscription } =
  await import("./mercado-pago");

const answer = (body: unknown) =>
  vi.stubGlobal("fetch", async () => Response.json(body));

afterEach(() => vi.unstubAllGlobals());

describe("Mercado Pago subscriptions", () => {
  it("accepts a cancelled subscription, which has no payment page", async () => {
    answer({ id: "s", status: "cancelled" });
    expect((await cancelSubscription("s")).status).toBe("cancelled");
    expect((await getSubscription("s")).status).toBe("cancelled");
  });

  it("needs the payment page of a new subscription", async () => {
    answer({ id: "s", status: "pending" });
    const error = await createSubscription({
      organizationId: "o",
      payerEmail: "buyer@example.com",
    }).catch((reason) => reason);
    expect(error).toBeInstanceOf(Error);
    expect(error).not.toBeInstanceOf(ZodError);
  });
});
