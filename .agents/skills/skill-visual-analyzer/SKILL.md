---
name: skill-visual-analyzer
description: Extract Design Tokens from reference images and design mockups. Use when analyzing a screenshot, mockup, or design reference to generate CSS custom properties, color palettes, typography scales, and spacing systems. Validates WCAG AA contrast ratios, generates fluid typography with clamp(), and defines consistent spacing grids. Triggers on requests like "analyze this design", "extract colors from this image", "generate design tokens from this mockup", "what fonts and colors does this design use".
---

# Skill Visual Analyzer (Vision Computacional)

Decompose reference images into actionable Design Tokens. Not just color extraction — full design system generation with accessibility validation.

## Analysis Workflow

1. Analyze the reference image (colors, typography, spacing, layout)
2. Extract color palette with semantic naming
3. Validate WCAG AA contrast ratios
4. Generate fluid typography scale with `clamp()`
5. Define spacing system (4px or 8px base grid)
6. Output as CSS custom properties and/or Tailwind config

## 1. Color Extraction & Theory

### Extraction Process

From the reference image, identify:

| Role           | What to Look For                        | CSS Variable            |
| -------------- | --------------------------------------- | ----------------------- |
| Primary        | Main CTA buttons, links, brand accent   | `--color-primary`       |
| Primary Dark   | Hover states, active states             | `--color-primary-dark`  |
| Primary Light  | Backgrounds, badges, highlights         | `--color-primary-light` |
| Secondary      | Secondary actions, complementary accent | `--color-secondary`     |
| Accent         | Special highlights, decorative elements | `--color-accent`        |
| Text           | Main body text color                    | `--color-text`          |
| Text Muted     | Captions, secondary text                | `--color-text-muted`    |
| Background     | Page background                         | `--color-bg`            |
| Background Alt | Section alternating backgrounds         | `--color-bg-alt`        |
| Border         | Dividers, card borders                  | `--color-border`        |

### Palette Generation from a Single Brand Color

If the design only provides one brand color, generate a full palette:

```
Given: Primary #2563eb

1. Primary Dark  -> Darken 15%         -> #1d4ed8
2. Primary Light -> Lighten 30%        -> #60a5fa
3. Secondary     -> Complementary hue  -> #7c3aed (rotate 30deg on color wheel)
4. Accent        -> Analogous warm     -> #f59e0b (rotate 180deg)
5. Neutral scale -> Desaturate primary -> #1e293b, #64748b, #e2e8f0
```

### WCAG AA Contrast Validation

Every text/background combination MUST meet these ratios:

| Element                            | Minimum Ratio | Standard |
| ---------------------------------- | ------------- | -------- |
| Normal text (< 18px)               | 4.5:1         | WCAG AA  |
| Large text (>= 18px bold, >= 24px) | 3:1           | WCAG AA  |
| UI components, icons               | 3:1           | WCAG AA  |

#### Contrast Check Formula

```
Relative Luminance:
  L = 0.2126 * R + 0.7152 * G + 0.0722 * B
  (where R, G, B are linearized: value <= 0.03928 ? value/12.92 : ((value+0.055)/1.055)^2.4)

Contrast Ratio:
  ratio = (L_lighter + 0.05) / (L_darker + 0.05)
```

#### Common Failing Pairs (avoid these)

| Foreground             | Background        | Ratio | Verdict            |
| ---------------------- | ----------------- | ----- | ------------------ |
| `#64748b` (gray)       | `#ffffff` (white) | 4.6:1 | PASS (barely)      |
| `#94a3b8` (light gray) | `#ffffff` (white) | 3.0:1 | FAIL for body text |
| `#60a5fa` (light blue) | `#ffffff` (white) | 2.4:1 | FAIL               |
| `#f59e0b` (amber)      | `#ffffff` (white) | 2.1:1 | FAIL               |

#### Fix Strategy

```
If contrast fails:
  1. Darken the foreground color until ratio >= 4.5
  2. Or lighten the background to a tinted version
  3. Never sacrifice readability for aesthetics
  4. Document the adjusted value and original value
```

## 2. Fluid Typography Scale

Generate font sizes using `clamp()` for seamless responsiveness:

### Scale Formula

```
clamp(MIN, PREFERRED, MAX)

Where:
  MIN = size at 320px viewport
  PREFERRED = fluid calculation (viewport-relative)
  MAX = size at 1280px viewport
```

### Standard Scale

| Token         | Min      | Preferred       | Max      | Use Case          |
| ------------- | -------- | --------------- | -------- | ----------------- |
| `--text-xs`   | 0.75rem  | 0.7rem + 0.25vw | 0.875rem | Captions, labels  |
| `--text-sm`   | 0.875rem | 0.8rem + 0.35vw | 1rem     | Small text, nav   |
| `--text-base` | 1rem     | 0.9rem + 0.5vw  | 1.125rem | Body text         |
| `--text-lg`   | 1.125rem | 1rem + 0.6vw    | 1.25rem  | Lead paragraphs   |
| `--text-xl`   | 1.25rem  | 1.1rem + 0.75vw | 1.5rem   | Card titles       |
| `--text-2xl`  | 1.5rem   | 1.2rem + 1.5vw  | 2rem     | Section subtitles |
| `--text-3xl`  | 1.875rem | 1.4rem + 2.4vw  | 2.5rem   | Section headings  |
| `--text-4xl`  | 2.25rem  | 1.6rem + 3.2vw  | 3.5rem   | Hero subtitle     |
| `--text-5xl`  | 3rem     | 2rem + 5vw      | 4.5rem   | Hero heading      |

### Adapting to Design Reference

When the reference image shows specific font sizes:

```
1. Measure the apparent heading size relative to body text
2. Identify the scale ratio (common: 1.25 Major Third, 1.333 Perfect Fourth)
3. Generate the full scale from that ratio
4. Apply clamp() with the formula:
   PREFERRED = MIN + ((MAX - MIN) * ((100vw - 320px) / (1280 - 320)))
   Simplified: MIN_REM + SLOPE_VW
```

### Font Pairing Rules

| Role     | Recommended Approach          | Examples                           |
| -------- | ----------------------------- | ---------------------------------- |
| Headings | Display/Serif for personality | Outfit, Playfair Display, DM Serif |
| Body     | Sans-serif for readability    | Inter, Roboto, DM Sans             |
| Mono     | For code/data                 | JetBrains Mono, Fira Code          |

**Rule**: Maximum 2 font families per project. Load only needed weights.

```html
<!-- Optimal Google Fonts loading -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Outfit:wght@500;600;700&display=swap"
  rel="stylesheet"
/>
```

## 3. Spacing System

### 8px Base Grid (default)

```css
--space-1: 0.25rem; /* 4px  - tight inline spacing */
--space-2: 0.5rem; /* 8px  - base unit */
--space-3: 0.75rem; /* 12px - compact padding */
--space-4: 1rem; /* 16px - standard padding */
--space-6: 1.5rem; /* 24px - card padding */
--space-8: 2rem; /* 32px - section gap */
--space-12: 3rem; /* 48px - large gap */
--space-16: 4rem; /* 64px - section padding */
--space-20: 5rem; /* 80px - large section padding */
--space-24: 6rem; /* 96px - hero spacing */
```

### Measuring from Reference Image

```
1. Identify the smallest repeated gap (usually 8px or 4px)
2. This is your base unit
3. All other spacing should be multiples of this unit
4. Verify: padding, margins, gaps all follow the grid
5. If spacing doesn't align to grid -> round to nearest multiple
```

### Tailwind Config Output

When Tailwind is used, output as `tailwind.config.mjs`:

```javascript
export default {
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#2563eb", dark: "#1d4ed8", light: "#60a5fa" },
        secondary: "#7c3aed",
        accent: "#f59e0b",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        heading: ["Outfit", "Inter", "sans-serif"],
      },
      fontSize: {
        "fluid-sm": "clamp(0.875rem, 0.8rem + 0.35vw, 1rem)",
        "fluid-base": "clamp(1rem, 0.9rem + 0.5vw, 1.125rem)",
        "fluid-lg": "clamp(1.25rem, 1.1rem + 0.75vw, 1.5rem)",
        "fluid-xl": "clamp(1.5rem, 1.2rem + 1.5vw, 2rem)",
        "fluid-2xl": "clamp(1.875rem, 1.4rem + 2.4vw, 2.5rem)",
        "fluid-3xl": "clamp(2.25rem, 1.6rem + 3.2vw, 3.5rem)",
        "fluid-hero": "clamp(3rem, 2rem + 5vw, 4.5rem)",
      },
    },
  },
};
```

## 4. Output Format

### CSS Custom Properties (default)

Generate `src/styles/variables.css`:

```css
:root {
  /* Extracted from: [reference image name] */
  /* Colors - WCAG AA verified */
  --color-primary: #2563eb; /* contrast vs white: 4.6:1 OK */
  --color-primary-dark: #1d4ed8; /* contrast vs white: 5.8:1 OK */
  --color-text: #1e293b; /* contrast vs white: 12.6:1 OK */
  --color-text-muted: #475569; /* contrast vs white: 5.9:1 OK */

  /* Typography - fluid scale */
  --text-base: clamp(1rem, 0.9rem + 0.5vw, 1.125rem);
  /* ... full scale ... */

  /* Spacing - 8px grid */
  --space-2: 0.5rem;
  /* ... full scale ... */
}
```

## Resources

- **[wcag-contrast.md](references/wcag-contrast.md)**: Complete WCAG AA/AAA reference tables, contrast calculation examples, and common color pair validations.
- **[typography-scales.md](references/typography-scales.md)**: Musical interval type scales, clamp() calculation formulas, and font pairing recommendations.
