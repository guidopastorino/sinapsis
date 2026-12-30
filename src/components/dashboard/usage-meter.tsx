import { formatNumber } from "@/lib/format";
import type { UsageCount } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Bar with the answers used out of the ones a plan includes. */
export function UsageMeter({
  label,
  used,
  limit,
}: UsageCount & { label: string }) {
  const isFull = used >= limit;
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="text-sm">{label}</span>
        <span className="text-muted-foreground text-sm tabular-nums">
          {formatNumber(used)} de {formatNumber(limit)}
        </span>
      </div>
      <div
        aria-hidden="true"
        className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn(
            "h-full rounded-full",
            // The dark theme's primary is a button color: too dark for a bar.
            isFull ? "bg-destructive" : "bg-primary dark:bg-sidebar-primary",
          )}
          style={{ width: `${Math.min(used / limit, 1) * 100}%` }}
        />
      </div>
    </div>
  );
}
