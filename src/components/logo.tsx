import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  href = "/",
  className,
}: {
  href?: "/" | "/dashboard";
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "w-fit rounded-sm font-heading font-semibold text-xl tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
    >
      <span className="marker mx-0 px-[0.25em]">Sinapsis</span>
    </Link>
  );
}
