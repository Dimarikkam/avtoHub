/**
 * AutoHub Design System — iOS / premium mobile (Uber, Avito, Ozon, Yandex Go)
 * Все UI-компоненты должны использовать эти токены.
 */
export const designTokens = {
  colors: {
    primary: "#007AFF",
    primaryHover: "#0066D6",
    background: "#F2F2F7",
    surface: "#FFFFFF",
    text: "#1C1C1E",
    textSecondary: "#8E8E93",
    textTertiary: "#AEAEB2",
    border: "rgba(0, 0, 0, 0.06)",
    borderLight: "#E5E5EA",
    fill: "#F2F2F7",
    fillSecondary: "#E5E5EA",
    separator: "#C6C6C8",
    destructive: "#FF3B30",
    success: "#34C759",
    warning: "#FF9500",
  },
  radius: {
    sm: 12,
    md: 16,
    lg: 20,
    xl: 24,
    card: 24,
    button: 20,
    sheet: 24,
    search: 20,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    "2xl": 24,
    "3xl": 32,
    screen: 16,
    section: 24,
  },
  touch: {
    min: 44,
    button: 52,
    search: 52,
    nav: 56,
  },
  shadow: {
    card: "0 2px 16px rgba(0, 0, 0, 0.06), 0 1px 4px rgba(0, 0, 0, 0.04)",
    elevated: "0 8px 32px rgba(0, 0, 0, 0.08), 0 2px 8px rgba(0, 0, 0, 0.04)",
    nav: "0 -4px 24px rgba(0, 0, 0, 0.06)",
  },
  typography: {
    largeTitle: "text-[28px] font-bold leading-tight tracking-tight text-[#1C1C1E]",
    title1: "text-[22px] font-semibold leading-snug tracking-tight text-[#1C1C1E]",
    title2: "text-[17px] font-semibold leading-snug text-[#1C1C1E]",
    title3: "text-[15px] font-semibold leading-snug text-[#1C1C1E]",
    body: "text-[15px] font-normal leading-relaxed text-[#1C1C1E]",
    callout: "text-[14px] font-normal leading-normal text-[#1C1C1E]",
    subhead: "text-[13px] font-normal leading-normal text-[#8E8E93]",
    footnote: "text-[12px] font-normal leading-normal text-[#8E8E93]",
    caption: "text-[11px] font-medium leading-normal text-[#8E8E93]",
  },
} as const;

export type DesignTokens = typeof designTokens;
