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
        role="meter"
        aria-label={label}
        aria-valuenow={used}
        aria-valuemin={0}
        aria-valuemax={limit}
        className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn(
            "h-full rounded-full",
            isFull ? "bg-destructive" : "bg-primary",
          )}
          style={{ width: `${Math.min(used / limit, 1) * 100}%` }}
        />
      </div>
    </div>
  );
}
