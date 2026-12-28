import { afterEach, describe, expect, it, vi } from "vitest";
import { ZodError } from "zod";

vi.mock("server-only", () => ({}));
vi.mock("../env", () => ({
  env: {
    MERCADOPAGO_ACCESS_TOKEN: "token",
    NEXT_PUBLIC_APP_URL: "https://example.com",
  },
}));

const { cancelSubscription, createPlan, getSubscription, listCharges } =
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

  it("needs the payment page of a new plan", async () => {
    answer({ id: "p" });
    const error = await createPlan("o").catch((reason) => reason);
    expect(error).toBeInstanceOf(Error);
    expect(error).not.toBeInstanceOf(ZodError);
  });
});

describe("Mercado Pago charges", () => {
  const charge = {
    id: 7,
    preapproval_id: "s",
    date_created: "2026-12-28T19:34:37.000-04:00",
    payment: { status: "approved" },
  };
  const { id: _, ...unfinished } = charge;

  it("skips a charge that has no id yet, without asking forever", async () => {
    const pages = [
      { paging: { total: 3 }, results: [unfinished, charge] },
      { paging: { total: 3 }, results: [{ ...charge, id: 8 }] },
    ];
    const offsets: (string | null)[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      offsets.push(new URL(url).searchParams.get("offset"));
      return Response.json(pages.shift());
    });
    expect((await listCharges("s")).map(({ id }) => id)).toEqual(["7", "8"]);
    expect(offsets).toEqual(["0", "2"]);
  });

  it("still rejects a charge with other data missing", async () => {
    answer({ paging: { total: 1 }, results: [{ id: 7 }] });
    await expect(listCharges("s")).rejects.toThrow("Unexpected answer");
  });
});
