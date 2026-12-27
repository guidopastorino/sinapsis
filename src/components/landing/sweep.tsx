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
    <span data-text={children} className={cn("sweep", onLoad && "sweep-load")}>
      {children}
    </span>
  );
}
