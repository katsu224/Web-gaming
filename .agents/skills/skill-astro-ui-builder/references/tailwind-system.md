# Tailwind System Reference

## tailwind.config.mjs (Aligned to Design System)

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "var(--color-primary)",
          dark: "var(--color-primary-dark)",
          light: "var(--color-primary-light)",
        },
        secondary: "var(--color-secondary)",
        accent: "var(--color-accent)",
        text: {
          DEFAULT: "var(--color-text)",
          muted: "var(--color-text-muted)",
          inverse: "var(--color-text-inverse)",
        },
        bg: {
          DEFAULT: "var(--color-bg)",
          alt: "var(--color-bg-alt)",
          dark: "var(--color-bg-dark)",
        },
        border: "var(--color-border)",
        success: "var(--color-success)",
        error: "var(--color-error)",
        warning: "var(--color-warning)",
      },
      fontFamily: {
        sans: "var(--font-sans)",
        heading: "var(--font-heading)",
        mono: "var(--font-mono)",
      },
      fontSize: {
        "fluid-xs": "var(--text-xs)",
        "fluid-sm": "var(--text-sm)",
        "fluid-base": "var(--text-base)",
        "fluid-lg": "var(--text-lg)",
        "fluid-xl": "var(--text-xl)",
        "fluid-2xl": "var(--text-2xl)",
        "fluid-3xl": "var(--text-3xl)",
        "fluid-4xl": "var(--text-4xl)",
        "fluid-hero": "var(--text-5xl)",
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
        "2xl": "var(--radius-2xl)",
      },
      boxShadow: {
        sm: "var(--shadow-sm)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
        xl: "var(--shadow-xl)",
      },
      transitionDuration: {
        fast: "150ms",
        base: "250ms",
        slow: "350ms",
      },
      zIndex: {
        dropdown: "10",
        sticky: "20",
        overlay: "30",
        modal: "40",
        toast: "50",
      },
    },
  },
  plugins: [],
};
```

## Allowed Classes Quick Reference

### Typography

| Purpose         | Allowed           | Forbidden                 |
| --------------- | ----------------- | ------------------------- |
| Hero heading    | `text-fluid-hero` | `text-[72px]`, `text-7xl` |
| Section heading | `text-fluid-3xl`  | `text-[2.5rem]`           |
| Subtitle        | `text-fluid-2xl`  | `text-[32px]`             |
| Card title      | `text-fluid-xl`   | `text-[20px]`             |
| Body            | `text-fluid-base` | `text-[16px]`             |
| Small           | `text-fluid-sm`   | `text-[14px]`             |
| Caption         | `text-fluid-xs`   | `text-[12px]`             |
| Heading font    | `font-heading`    | `font-['Outfit']`         |
| Body font       | `font-sans`       | `font-['Inter']`          |

### Colors

| Purpose        | Allowed                      | Forbidden                         |
| -------------- | ---------------------------- | --------------------------------- |
| Brand color    | `bg-primary`, `text-primary` | `bg-[#2563eb]`                    |
| Dark variant   | `bg-primary-dark`            | `bg-blue-700`                     |
| Body text      | `text-text`                  | `text-[#1e293b]`, `text-gray-800` |
| Muted text     | `text-text-muted`            | `text-gray-500`                   |
| Background     | `bg-bg`                      | `bg-white` (use `bg-bg` instead)  |
| Alt background | `bg-bg-alt`                  | `bg-gray-50`                      |
| Borders        | `border-border`              | `border-gray-200`                 |

### Spacing

| Purpose           | Allowed                    | Forbidden            |
| ----------------- | -------------------------- | -------------------- |
| Section padding   | `py-16 md:py-24`           | `py-[5rem]`          |
| Container padding | `px-4 md:px-8`             | `px-[1.5rem]`        |
| Card padding      | `p-6 md:p-8`               | `p-[1.75rem]`        |
| Grid gap          | `gap-6 md:gap-8`           | `gap-[1.5rem]`       |
| Content gap       | `space-y-4` or `space-y-6` | `space-y-[1.125rem]` |

## Image Optimization Checklist

```
For every <Image> or <img>:
  [ ] Has descriptive alt text (or alt="" if decorative)
  [ ] Has explicit width and height (prevents CLS)
  [ ] Uses format="webp" (or "avif")
  [ ] Above fold: loading="eager" fetchpriority="high"
  [ ] Below fold: loading="lazy"
  [ ] Quality set: 60-80 depending on importance
  [ ] Uses astro:assets Image component (not raw <img>)
```
