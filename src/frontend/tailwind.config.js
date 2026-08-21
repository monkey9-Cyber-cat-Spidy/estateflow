import typography from "@tailwindcss/typography";
import containerQueries from "@tailwindcss/container-queries";
import animate from "tailwindcss-animate";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["index.html", "src/**/*.{js,ts,jsx,tsx,html,css}"],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      fontFamily: {
        display: ["'Plus Jakarta Sans'", "system-ui", "sans-serif"],
        sans: ["'Inter'", "system-ui", "sans-serif"],
        body: ["'Inter'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
        serif: ["'Fraunces'", "Georgia", "serif"],
      },
      colors: {
        /* Tokens the kit alpha-modifies are mapped through bare-triplet
         * companions (--x-t in index.css) so Tailwind can inject <alpha-value>;
         * a plain full-oklch var() silently DROPS /N modifiers (dead classes).
         * Solid usages compute to identical colors. */
        border: "var(--border)",
        input: "var(--input)",
        ring: "oklch(var(--ring-t) / <alpha-value>)",
        background: "var(--background)",
        foreground: "var(--foreground)",
        navy: "var(--navy)",
        gold: "var(--gold)",
        cream: "var(--cream)",
        money: "oklch(var(--money-t) / <alpha-value>)",
        "accent-tint": "var(--accent-tint)",
        "accent-deep": "var(--accent-deep)",
        primary: {
          DEFAULT: "oklch(var(--primary-t) / <alpha-value>)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        destructive: {
          DEFAULT: "oklch(var(--destructive-t) / <alpha-value>)",
          foreground: "var(--destructive-foreground)",
          deep: "oklch(var(--destructive-deep-t) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "oklch(var(--muted-t) / <alpha-value>)",
          foreground: "oklch(var(--muted-foreground-t) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        chart: {
          1: "var(--chart-1)",
          2: "var(--chart-2)",
          3: "var(--chart-3)",
          4: "var(--chart-4)",
          5: "var(--chart-5)",
        },
        sidebar: {
          DEFAULT: "var(--sidebar)",
          foreground: "var(--sidebar-foreground)",
          primary: "var(--sidebar-primary)",
          "primary-foreground": "var(--sidebar-primary-foreground)",
          accent: "var(--sidebar-accent)",
          "accent-foreground": "var(--sidebar-accent-foreground)",
          border: "var(--sidebar-border)",
          ring: "var(--sidebar-ring)",
        },
        success: {
          DEFAULT: "oklch(var(--success-t) / <alpha-value>)",
          foreground: "var(--success-foreground)",
          deep: "oklch(var(--success-deep-t) / <alpha-value>)",
        },
        warning: {
          DEFAULT: "oklch(var(--warning-t) / <alpha-value>)",
          foreground: "var(--warning-foreground)",
        },
        hero: {
          DEFAULT: "oklch(var(--hero-text) / <alpha-value>)",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        control: "var(--radius-control)",
        card: "var(--radius-card)",
        pill: "var(--radius-pill)",
      },
      zIndex: {
        base: "0",
        dropdown: "10",
        sticky: "20",
        modal: "30",
        popover: "40",
        toast: "50",
      },
      borderWidth: {
        thin: "var(--border-thin)",
        medium: "var(--border-medium)",
        thick: "var(--border-thick)",
      },
      transitionDuration: {
        fast: "var(--duration-fast)",
        normal: "var(--duration-normal)",
        slow: "var(--duration-slow)",
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgba(0,0,0,0.05)",
                card: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px -1px rgba(0,0,0,0.04)',
                "card-hover": '0 8px 30px -8px rgba(0,0,0,0.12), 0 4px 12px -4px rgba(0,0,0,0.06)',
        "lg-soft": "0 10px 40px -10px rgba(0,0,0,0.08), 0 2px 8px -2px rgba(0,0,0,0.04)",
        overlay: '0 20px 60px -12px rgba(0,0,0,0.15)',
        low: "var(--shadow-low)",
        medium: "var(--shadow-medium)",
        high: "var(--shadow-high)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in-bottom": {
          from: { opacity: "0", transform: "translateY(16px) scale(0.97)" },
          to:   { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "accordion-down":  "accordion-down 0.2s ease-out",
        "accordion-up":    "accordion-up 0.2s ease-out",
        "fade-in":         "fade-in 0.22s cubic-bezier(0.22,1,0.36,1) both",
        "slide-in-bottom": "slide-in-bottom 0.25s cubic-bezier(0.22,1,0.36,1) both",
        shimmer:           "shimmer 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [typography, containerQueries, animate],
};
