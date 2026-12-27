"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/**
 * Starts the animations of its children the first time they are on screen, by
 * changing `data-view`. Without JavaScript they just show their final state.
 */
export function InView({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<"before" | "in">();

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setView(entry.isIntersecting ? "in" : "before");
        if (entry.isIntersecting) observer.disconnect();
      },
      { threshold: 0.35 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} data-view={view} className={className}>
      {children}
    </div>
  );
}
