export type Charge = {
  id: string;
  subscriptionId: string;
  date: Date;
  isPaid: boolean;
};

type PaidCharge = Pick<Charge, "id" | "date">;

/**
 * Newest charge that was paid. The one we already know stays unless Mercado
 * Pago says that it was refunded: a new charge can take a while to appear in
 * its search, and that must not take the plan away from who paid.
 */
export function latestPaidCharge(
  charges: Charge[],
  known: PaidCharge | null,
): PaidCharge | null {
  const wasRefunded = charges.some(
    ({ id, isPaid }) => id === known?.id && !isPaid,
  );
  let latest = wasRefunded ? null : known;
  for (const { id, date, isPaid } of charges) {
    if (isPaid && (!latest || date > latest.date)) latest = { id, date };
  }
  return latest;
}
