"use client";

import { useCallback } from "react";
import { triggerHaptic, type HapticStyle } from "@/shared/lib/haptics";

export function useHaptic() {
  return useCallback((style: HapticStyle = "light") => {
    triggerHaptic(style);
  }, []);
}
