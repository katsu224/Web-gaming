/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#eef2ff",
          100: "#dde4ff",
          200: "#c3cdff",
          300: "#9eabff",
          400: "#7a82ff",
          500: "#6c5ce7",
          600: "#5b3fcf",
          700: "#4c32a8",
          800: "#3d2a85",
          900: "#2d1f6b",
          950: "#0f0a2e",
        },
        accent: {
          cyan: "#00f0ff",
          blue: "#4361ee",
          purple: "#7b2ff7",
          pink: "#f72fff",
        },
        dark: {
          900: "#060613",
          800: "#0a0a1f",
          700: "#10102b",
          600: "#1a1a3e",
          500: "#252551",
        },
      },
      fontFamily: {
        heading: ["Outfit Variable", "system-ui", "sans-serif"],
        body: ["Inter Variable", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-gaming":
          "linear-gradient(135deg, #060613 0%, #1a1a3e 50%, #0f0a2e 100%)",
        "gradient-card":
          "linear-gradient(135deg, rgba(108, 92, 231, 0.15) 0%, rgba(0, 240, 255, 0.08) 100%)",
        "gradient-cta":
          "linear-gradient(135deg, #6c5ce7 0%, #4361ee 50%, #00f0ff 100%)",
      },
      boxShadow: {
        "glow-cyan": "0 0 20px rgba(0, 240, 255, 0.3)",
        "glow-purple": "0 0 20px rgba(108, 92, 231, 0.4)",
        "glow-sm": "0 0 10px rgba(0, 240, 255, 0.2)",
        card: "0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05)",
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
        "slide-up": "slideUp 0.6s ease-out",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-15px)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 20px rgba(0, 240, 255, 0.3)" },
          "50%": { boxShadow: "0 0 40px rgba(0, 240, 255, 0.6)" },
        },
        slideUp: {
          "0%": { opacity: 0, transform: "translateY(20px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
      fontSize: {
        "fluid-sm": "clamp(0.8rem, 0.17vw + 0.76rem, 0.89rem)",
        "fluid-base": "clamp(1rem, 0.34vw + 0.91rem, 1.19rem)",
        "fluid-lg": "clamp(1.25rem, 0.61vw + 1.1rem, 1.58rem)",
        "fluid-xl": "clamp(1.56rem, 1vw + 1.31rem, 2.11rem)",
        "fluid-2xl": "clamp(1.95rem, 1.56vw + 1.56rem, 2.81rem)",
        "fluid-3xl": "clamp(2.44rem, 2.38vw + 1.85rem, 3.75rem)",
        "fluid-4xl": "clamp(3.05rem, 3.54vw + 2.17rem, 5rem)",
      },
      spacing: {
        "fluid-1": "clamp(0.25rem, 0.5vw, 0.5rem)",
        "fluid-2": "clamp(0.5rem, 1vw, 1rem)",
        "fluid-3": "clamp(0.75rem, 1.5vw, 1.5rem)",
        "fluid-4": "clamp(1rem, 2vw, 2rem)",
        "fluid-5": "clamp(1.5rem, 3vw, 3rem)",
        "fluid-6": "clamp(2rem, 4vw, 4rem)",
        "fluid-8": "clamp(3rem, 6vw, 6rem)",
      },
    },
  },
  plugins: [],
};
