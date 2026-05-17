"use client";

import { useCallback, useState } from "react";

/** Brief refresh state for pull-to-refresh (no artificial page load delay). */
export function useRefreshing() {
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async (fn?: () => Promise<void> | void) => {
    setRefreshing(true);
    try {
      await fn?.();
    } finally {
      setRefreshing(false);
    }
  }, []);

  return { refreshing, refresh };
}
