import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";
import { screens } from "./src/shared/config/breakpoints";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/shared/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/entities/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/widgets/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    screens,
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        ios: {
          bg: "#F2F2F7",
          surface: "#FFFFFF",
          text: "#1C1C1E",
          secondary: "#8E8E93",
          separator: "#E5E5EA",
          fill: "#E5E5EA",
        },
        primary: {
          DEFAULT: "#007AFF",
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "16px",
        sm: "12px",
        xl: "20px",
        "2xl": "20px",
        "3xl": "24px",
        card: "24px",
      },
      boxShadow: {
        soft: "0 2px 16px rgba(0, 0, 0, 0.06), 0 1px 4px rgba(0, 0, 0, 0.04)",
        card: "0 8px 32px rgba(0, 0, 0, 0.08), 0 2px 8px rgba(0, 0, 0, 0.04)",
        ios: "0 2px 16px rgba(0, 0, 0, 0.06), 0 1px 4px rgba(0, 0, 0, 0.04)",
        "ios-lg": "0 8px 32px rgba(0, 0, 0, 0.08), 0 2px 8px rgba(0, 0, 0, 0.04)",
        "ios-xl": "0 12px 40px rgba(0, 0, 0, 0.1)",
        "ios-nav": "0 -4px 24px rgba(0, 0, 0, 0.06)",
        "ios-primary": "0 2px 12px rgba(0, 122, 255, 0.35)",
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
      },
      fontSize: {
        "ios-large": ["28px", { lineHeight: "1.15", fontWeight: "700", letterSpacing: "-0.02em" }],
        "ios-title": ["22px", { lineHeight: "1.25", fontWeight: "600", letterSpacing: "-0.02em" }],
        "ios-headline": ["17px", { lineHeight: "1.3", fontWeight: "600" }],
        "ios-body": ["15px", { lineHeight: "1.45", fontWeight: "400" }],
        "ios-callout": ["14px", { lineHeight: "1.35", fontWeight: "400" }],
        "ios-subhead": ["13px", { lineHeight: "1.35", fontWeight: "400" }],
        "ios-caption": ["11px", { lineHeight: "1.3", fontWeight: "500" }],
      },
      spacing: {
        "ios-screen": "16px",
        "ios-section": "24px",
      },
      minHeight: {
        touch: "44px",
        "ios-btn": "52px",
        "ios-search": "52px",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
