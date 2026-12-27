import { cn } from "@/lib/utils";

/** A word or short phrase crossed by the highlighter. See landing.css. */
export function Sweep({
  children,
  onLoad = false,
}: {
  children: string;
  /** Draws it when the page loads, not when an `InView` parent shows up. */
  onLoad?: boolean;
}) {
  return (
    <span className={cn("sweep", onLoad && "sweep-load")}>
      {children}
      <span aria-hidden="true" className="sweep-mark">
        {children}
      </span>
    </span>
  );
}
