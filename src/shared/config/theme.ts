import { designTokens } from "./design-tokens";

/** @deprecated Prefer designTokens — kept for backward compatibility */
export const theme = {
  colors: {
    primary: designTokens.colors.primary,
    primaryForeground: designTokens.colors.surface,
    background: designTokens.colors.surface,
    foreground: designTokens.colors.text,
    muted: designTokens.colors.fill,
    mutedForeground: designTokens.colors.textSecondary,
    accent: "#E8F4FF",
    border: designTokens.colors.borderLight,
    destructive: designTokens.colors.destructive,
  },
  radius: {
    sm: `${designTokens.radius.sm}px`,
    md: `${designTokens.radius.md}px`,
    lg: `${designTokens.radius.lg}px`,
    xl: `${designTokens.radius.xl}px`,
    full: "9999px",
  },
  shadow: {
    soft: designTokens.shadow.card,
    card: designTokens.shadow.elevated,
  },
} as const;

export { designTokens };
