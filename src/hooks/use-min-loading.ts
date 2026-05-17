"use client";

import { useCallback, useState } from "react";

/** @deprecated Use useRefreshing — no artificial delay on mount */
export function useMinLoading(_minMs = 0) {
  const [loading] = useState(false);

  const refresh = useCallback(async (fn?: () => Promise<void> | void) => {
    await fn?.();
  }, []);

  return { loading, refresh, setLoading: () => {} };
}
