"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { billingQuery } from "@/lib/queries";

const WARNING_SHARE = 0.8;

/** Warns the team before customers are left without answers, and after. */
export function UsageAlert() {
  const { data } = useQuery(billingQuery);
  if (!data) return null;

  const { plan, periodEnd } = data;
  const { used, limit } = data.responses;
  if (used < limit * WARNING_SHARE) return null;

  return (
    <section
      role="status"
      className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border bg-card p-5"
    >
      <p className="min-w-0 flex-1 basis-72">
        {used >= limit
          ? `Tu agente dejó de responder: usaste las ${limit} respuestas de tu plan. Se renuevan el ${formatDate(periodEnd)}.`
          : `Te quedan ${limit - used} respuestas hasta el ${formatDate(periodEnd)}.`}
      </p>
      <Button asChild variant={plan === "free" ? "default" : "outline"}>
        <Link href="/dashboard/plan">
          {plan === "free" ? "Pasar a Pro" : "Ver plan"}
        </Link>
      </Button>
    </section>
  );
}
