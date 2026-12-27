"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/** Shows loading and error states until the query has data. */
export function QueryState<T>({
  query,
  children,
}: {
  query: UseQueryResult<T>;
  children: (data: T) => ReactNode;
}) {
  if (query.data !== undefined) return children(query.data);

  if (query.isError) {
    return (
      <div role="alert" className="rounded-xl border bg-card p-6">
        <p>{query.error.message}</p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => query.refetch()}
        >
          Reintentar
        </Button>
      </div>
    );
  }

  return (
    <output aria-label="Cargando" className="block space-y-4">
      <Skeleton className="h-28 rounded-xl" />
      <Skeleton className="h-56 rounded-xl" />
    </output>
  );
}
