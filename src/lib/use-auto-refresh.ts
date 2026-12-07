"use client";

import { useEffect, useRef } from "react";

/**
 * Periodically invokes `callback` while the page is visible and on tab focus,
 * keeping customer and master views synchronized in real time.
 */
export function useAutoRefresh(
  callback: () => void | Promise<void>,
  enabled = true,
  intervalMs = 12000
) {
  const cbRef = useRef(callback);
  cbRef.current = callback;

  useEffect(() => {
    if (!enabled) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void cbRef.current();
      }
    }, intervalMs);

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void cbRef.current();
      }
    };

    const onFocus = () => {
      void cbRef.current();
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", onFocus);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onFocus);
    };
  }, [enabled, intervalMs]);
}
