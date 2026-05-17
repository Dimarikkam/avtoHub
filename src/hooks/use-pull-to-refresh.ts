"use client";

import { useCallback, useRef, useState } from "react";
import { triggerHaptic } from "@/shared/lib/haptics";

const THRESHOLD = 72;
const MAX_PULL = 120;

export interface UsePullToRefreshOptions {
  onRefresh: () => Promise<void> | void;
  disabled?: boolean;
}

export function usePullToRefresh({ onRefresh, disabled }: UsePullToRefreshOptions) {
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(0);
  const pulling = useRef(false);

  const canPull = useCallback(() => {
    if (typeof window === "undefined") return false;
    return window.scrollY <= 2;
  }, []);

  const onTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (disabled || refreshing) return;
      if (!canPull()) return;
      startY.current = e.touches[0].clientY;
      pulling.current = true;
    },
    [canPull, disabled, refreshing]
  );

  const onTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!pulling.current || disabled || refreshing) return;
      const delta = e.touches[0].clientY - startY.current;
      if (delta <= 0) {
        setPullDistance(0);
        return;
      }
      const damped = Math.min(MAX_PULL, delta * 0.45);
      setPullDistance(damped);
    },
    [disabled, refreshing]
  );

  const onTouchEnd = useCallback(async () => {
    if (!pulling.current) return;
    pulling.current = false;

    if (pullDistance >= THRESHOLD && !refreshing) {
      triggerHaptic("medium");
      setRefreshing(true);
      setPullDistance(THRESHOLD * 0.6);
      try {
        await onRefresh();
        triggerHaptic("success");
      } finally {
        setRefreshing(false);
        setPullDistance(0);
      }
      return;
    }

    setPullDistance(0);
  }, [onRefresh, pullDistance, refreshing]);

  const progress = Math.min(1, pullDistance / THRESHOLD);

  return {
    pullDistance,
    refreshing,
    progress,
    handlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
    },
  };
}
