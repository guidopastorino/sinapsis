import { describe, expect, it } from "vitest";
import {
  addMonth,
  chargeCheckInterval,
  type PaidPeriod,
  resolvePlanPeriod,
} from "./period";

const date = (iso: string) => new Date(iso);

const paid = (values: Partial<PaidPeriod> = {}): PaidPeriod => ({
  status: "authorized",
  periodStart: date("2027-01-10T15:00:00Z"),
  periodEnd: date("2027-02-10T15:00:00Z"),
  ...values,
});

describe("addMonth", () => {
  it("keeps the day of the month", () => {
    expect(addMonth(date("2026-12-10T15:00:00Z"))).toEqual(
      date("2027-01-10T15:00:00Z"),
    );
  });

  it("uses the last day of a shorter month", () => {
    expect(addMonth(date("2027-01-31T15:00:00Z"))).toEqual(
      date("2027-02-28T15:00:00Z"),
    );
  });
});

describe("resolvePlanPeriod", () => {
  it("gives the free plan by calendar month in Argentina", () => {
    // Still December 31 in Argentina.
    expect(resolvePlanPeriod([], date("2027-01-01T02:00:00Z"))).toEqual({
      plan: "free",
      start: date("2026-12-01T03:00:00Z"),
      end: date("2027-01-01T03:00:00Z"),
    });
  });

  it("does not give Pro before the first charge is approved", () => {
    const subscription = paid({ periodStart: null, periodEnd: null });
    const { plan } = resolvePlanPeriod(
      [subscription],
      date("2027-01-10T16:00:00Z"),
    );
    expect(plan).toBe("free");
  });

  it("gives Pro during the paid period", () => {
    expect(resolvePlanPeriod([paid()], date("2027-01-20T00:00:00Z"))).toEqual({
      plan: "pro",
      start: date("2027-01-10T15:00:00Z"),
      end: date("2027-02-10T15:00:00Z"),
    });
  });

  it("waits some days for the renewal, unless it was cancelled", () => {
    const now = date("2027-02-12T00:00:00Z");
    expect(resolvePlanPeriod([paid()], now).plan).toBe("pro");
    expect(resolvePlanPeriod([paid({ status: "cancelled" })], now).plan).toBe(
      "free",
    );
    expect(resolvePlanPeriod([paid()], date("2027-02-14T00:00:00Z")).plan).toBe(
      "free",
    );
  });

  it("keeps a cancelled subscription until the paid period ends", () => {
    const { plan } = resolvePlanPeriod(
      [paid({ status: "cancelled" })],
      date("2027-02-10T14:00:00Z"),
    );
    expect(plan).toBe("pro");
  });

  it("uses the newest paid period", () => {
    const start = date("2027-01-15T00:00:00Z");
    const newer = paid({
      periodStart: start,
      periodEnd: date("2027-02-15T00:00:00Z"),
    });
    const period = resolvePlanPeriod(
      [newer, paid({ status: "cancelled" })],
      date("2027-01-20T00:00:00Z"),
    );
    expect(period.start).toEqual(start);
  });
});

describe("chargeCheckInterval", () => {
  const now = date("2027-01-20T00:00:00Z");
  const unpaid = { periodStart: null, periodEnd: null };

  it("looks for the first charge every minute", () => {
    expect(chargeCheckInterval(paid(unpaid), now)).toBe(60_000);
  });

  it("looks for a late renewal every hour", () => {
    const late = date("2027-02-11T00:00:00Z");
    expect(chargeCheckInterval(paid(), late)).toBe(3_600_000);
  });

  it("does not look when no charge is expected", () => {
    expect(chargeCheckInterval(paid(), now)).toBeNull();
    const cancelled = paid({ ...unpaid, status: "cancelled" });
    expect(chargeCheckInterval(cancelled, now)).toBeNull();
  });
});
