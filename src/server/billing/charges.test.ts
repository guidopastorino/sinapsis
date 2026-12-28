import { describe, expect, it } from "vitest";
import { type Charge, latestPaidCharge } from "./charges";

const charge = (id: string, day: number, isPaid = true): Charge => ({
  id,
  subscriptionId: "s",
  date: new Date(Date.UTC(2027, 0, day)),
  isPaid,
});

describe("latestPaidCharge", () => {
  it("ignores charges that were not paid", () => {
    expect(latestPaidCharge([charge("a", 1, false)], null)).toBeNull();
    const charges = [charge("b", 5), charge("c", 9, false), charge("a", 1)];
    expect(latestPaidCharge(charges, null)?.id).toBe("b");
  });

  it("keeps the known charge while the search does not show it", () => {
    expect(latestPaidCharge([], charge("b", 5))?.id).toBe("b");
    expect(latestPaidCharge([charge("a", 1)], charge("b", 5))?.id).toBe("b");
  });

  it("moves to a newer charge", () => {
    expect(latestPaidCharge([charge("b", 5)], charge("a", 1))?.id).toBe("b");
  });

  it("drops a refunded charge", () => {
    const refunded = charge("b", 5, false);
    expect(latestPaidCharge([refunded], charge("b", 5))).toBeNull();
    expect(
      latestPaidCharge([charge("a", 1), refunded], charge("b", 5))?.id,
    ).toBe("a");
  });
});
