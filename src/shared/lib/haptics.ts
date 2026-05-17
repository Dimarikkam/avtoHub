export type HapticStyle = "light" | "medium" | "heavy" | "success" | "warning" | "error" | "selection";

const PATTERNS: Record<HapticStyle, number | number[]> = {
  light: 10,
  medium: 20,
  heavy: 35,
  selection: 5,
  success: [10, 50, 20],
  warning: [15, 40, 15],
  error: [25, 60, 25, 60, 25],
};

export function triggerHaptic(style: HapticStyle = "light"): void {
  if (typeof window === "undefined" || !("vibrate" in navigator)) return;
  try {
    navigator.vibrate(PATTERNS[style]);
  } catch {
    // ignore unsupported environments
  }
}
