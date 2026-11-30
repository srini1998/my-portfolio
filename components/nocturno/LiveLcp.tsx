"use client";
import { useEffect, useState } from "react";

/**
 * This visit's Largest Contentful Paint, measured by the browser itself
 * (PerformanceObserver, no library). Renders nothing until a value exists or where
 * the API is unsupported (e.g. Safari). Not aria-live: it is a footnote.
 */
export function LiveLcp() {
  const [ms, setMs] = useState<number | null>(null);
  useEffect(() => {
    if (
      typeof PerformanceObserver === "undefined" ||
      !PerformanceObserver.supportedEntryTypes?.includes(
        "largest-contentful-paint",
      )
    )
      return;
    const observer = new PerformanceObserver((list) => {
      const last = list.getEntries().at(-1);
      if (last) setMs(last.startTime);
    });
    observer.observe({ type: "largest-contentful-paint", buffered: true });
    return () => observer.disconnect();
  }, []);
  // Nothing until the browser reports a real value (never a placeholder).
  if (ms === null) return null;
  return (
    <span title="Largest Contentful Paint for this visit, measured in your browser">
      This visit: page painted in {(ms / 1000).toFixed(2)} s (LCP)
    </span>
  );
}
