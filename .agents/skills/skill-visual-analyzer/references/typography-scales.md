# Typography Scales

## Musical Interval Scales

Choose a scale ratio based on the design's visual hierarchy:

| Scale Name       | Ratio     | Best For                    | Heading Range           |
| ---------------- | --------- | --------------------------- | ----------------------- |
| Minor Second     | 1.067     | Dense UI, dashboards        | Subtle size differences |
| Major Second     | 1.125     | Compact layouts             | Moderate hierarchy      |
| Minor Third      | 1.200     | General purpose             | Balanced hierarchy      |
| **Major Third**  | **1.250** | **Landing pages (default)** | **Clear hierarchy**     |
| Perfect Fourth   | 1.333     | Bold designs, magazines     | Strong contrast         |
| Augmented Fourth | 1.414     | Large hero-driven pages     | Dramatic contrast       |
| Perfect Fifth    | 1.500     | Minimal text, art-focused   | Very large headings     |

## Generating a Scale

Given base size (1rem = 16px) and ratio (1.250 Major Third):

```
Step -2: 1rem / 1.250^2 = 0.64rem (10.24px) -> text-step--2
Step -1: 1rem / 1.250   = 0.80rem (12.80px) -> text-step--1
Step  0: 1rem            = 1.00rem (16.00px) -> text-step-0 (base)
Step  1: 1rem * 1.250    = 1.25rem (20.00px) -> text-step-1
Step  2: 1rem * 1.250^2  = 1.56rem (25.00px) -> text-step-2
Step  3: 1rem * 1.250^3  = 1.95rem (31.25px) -> text-step-3
Step  4: 1rem * 1.250^4  = 2.44rem (39.06px) -> text-step-4
Step  5: 1rem * 1.250^5  = 3.05rem (48.83px) -> text-step-5
Step  6: 1rem * 1.250^6  = 3.81rem (61.04px) -> text-step-6
```

---

## Step-Based Naming Convention

Usar `text-step-N` en lugar de nombres de tamaño (`sm`, `lg`, `xl`). Esto permite:

1. **Escalar todo el sistema** cambiando solo el ratio base
2. **Naming semántico** que no depende de un tamaño absoluto
3. **Mapeo directo** a la escala musical elegida

### Mapeo Step → Uso Semántico

| Step           | Uso Principal         | HTML Sugerido   | Equivalente Tailwind |
| -------------- | --------------------- | --------------- | -------------------- |
| `text-step--2` | Labels mínimos, legal | `<small>`       | ~`text-xs`           |
| `text-step--1` | Captions, footnotes   | `<span>`        | ~`text-sm`           |
| `text-step-0`  | Body text (base)      | `<p>`           | ~`text-base`         |
| `text-step-1`  | Lead paragraphs       | `<p class="">`  | ~`text-lg`           |
| `text-step-2`  | Card titles           | `<h4>`          | ~`text-xl`           |
| `text-step-3`  | Section subtitle      | `<h3>`          | ~`text-2xl`          |
| `text-step-4`  | Section heading       | `<h2>`          | ~`text-3xl`          |
| `text-step-5`  | Hero subtitle         | `<h1>`          | ~`text-4xl`          |
| `text-step-6`  | Hero heading display  | `<h1 class="">` | ~`text-5xl`          |

---

## clamp() Calculation

Formula for fluid scaling between 320px and 1280px viewports:

```
SLOPE = (MAX_SIZE - MIN_SIZE) / (MAX_VIEWPORT - MIN_VIEWPORT)
SLOPE = (MAX_REM - MIN_REM) / (1280 - 320) * 100
       = (MAX_REM - MIN_REM) / 9.6    (in vw units)

INTERCEPT = MIN_REM - (SLOPE / 100 * MIN_VIEWPORT_REM)
          = MIN_REM - (SLOPE / 100 * 20)

Result: clamp(MIN_REM, INTERCEPT + SLOPE_VW, MAX_REM)
```

### Worked Example: Hero Heading (text-step-6)

```
Want: 48px at 320px viewport, 72px at 1280px viewport
MIN = 3rem, MAX = 4.5rem

SLOPE = (4.5 - 3) / 9.6 = 0.156 -> ~1.56vw
INTERCEPT = 3 - (1.56 / 100 * 20) = 3 - 0.312 = 2.69rem

Result: clamp(3rem, 2.69rem + 1.56vw, 4.5rem)

Simplified (approximate): clamp(3rem, 2rem + 5vw, 4.5rem)
```

### Full Step Scale with clamp()

| Step    | Min      | Preferred       | Max      |
| ------- | -------- | --------------- | -------- |
| step--2 | 0.69rem  | 0.65rem + 0.2vw | 0.75rem  |
| step--1 | 0.8rem   | 0.75rem + 0.3vw | 0.875rem |
| step-0  | 1rem     | 0.9rem + 0.5vw  | 1.125rem |
| step-1  | 1.125rem | 1rem + 0.6vw    | 1.25rem  |
| step-2  | 1.25rem  | 1.1rem + 0.75vw | 1.5rem   |
| step-3  | 1.5rem   | 1.2rem + 1.5vw  | 2rem     |
| step-4  | 1.875rem | 1.4rem + 2.4vw  | 2.5rem   |
| step-5  | 2.25rem  | 1.6rem + 3.2vw  | 3.5rem   |
| step-6  | 3rem     | 2rem + 5vw      | 4.5rem   |

---

## Optimal Line Height & Letter Spacing per Step

| Step Range | Line Height | Letter Spacing | Reasoning                       |
| ---------- | ----------- | -------------- | ------------------------------- |
| -2 to -1   | 1.5         | 0.02em         | Small text needs breathing room |
| 0 to 1     | 1.6 – 1.7   | normal         | Optimal reading for body text   |
| 2 to 3     | 1.3 – 1.4   | -0.01em        | Compact but readable titles     |
| 4 to 5     | 1.15 – 1.25 | -0.02em        | Large headings, tighter         |
| 6          | 1.05 – 1.1  | -0.03em        | Display text, very compact      |

### Tailwind fontSize Config with Line Height

```javascript
// In tailwind.config.mjs → theme.extend.fontSize
fontSize: {
  'step--2': ['clamp(0.69rem, 0.65rem + 0.2vw, 0.75rem)', { lineHeight: '1.5', letterSpacing: '0.02em' }],
  'step--1': ['clamp(0.8rem, 0.75rem + 0.3vw, 0.875rem)', { lineHeight: '1.5', letterSpacing: '0.02em' }],
  'step-0':  ['clamp(1rem, 0.9rem + 0.5vw, 1.125rem)',    { lineHeight: '1.65' }],
  'step-1':  ['clamp(1.125rem, 1rem + 0.6vw, 1.25rem)',   { lineHeight: '1.5' }],
  'step-2':  ['clamp(1.25rem, 1.1rem + 0.75vw, 1.5rem)',  { lineHeight: '1.35', letterSpacing: '-0.01em' }],
  'step-3':  ['clamp(1.5rem, 1.2rem + 1.5vw, 2rem)',      { lineHeight: '1.3', letterSpacing: '-0.01em' }],
  'step-4':  ['clamp(1.875rem, 1.4rem + 2.4vw, 2.5rem)',  { lineHeight: '1.2', letterSpacing: '-0.02em' }],
  'step-5':  ['clamp(2.25rem, 1.6rem + 3.2vw, 3.5rem)',   { lineHeight: '1.15', letterSpacing: '-0.02em' }],
  'step-6':  ['clamp(3rem, 2rem + 5vw, 4.5rem)',           { lineHeight: '1.05', letterSpacing: '-0.03em' }],
},
```

---

## Font Pairing Recommendations

### Display + Sans Combinations

| Heading Font     | Body Font     | Vibe                         |
| ---------------- | ------------- | ---------------------------- |
| Outfit           | Inter         | Modern, clean, tech          |
| Playfair Display | DM Sans       | Elegant, luxury, hospitality |
| DM Serif Display | Inter         | Classic meets modern         |
| Space Grotesk    | Work Sans     | Startup, creative            |
| Fraunces         | Source Sans 3 | Warm, editorial              |
| Clash Display    | Satoshi       | Bold, trendy, creative       |
| Orbitron         | Inter         | Gaming, sci-fi, futuristic   |
| Rajdhani         | Inter         | Gaming, tech, cyberpunk      |

### Weight Loading Strategy

Load only the weights you use. For most landing pages:

```
Headings: 600 (semibold) + 700 (bold)
Body: 400 (regular) + 500 (medium) + 600 (semibold)
Total: 5 weights maximum across both families
```

### Performance Impact

| Weights Loaded | Approx Size | Impact           |
| -------------- | ----------- | ---------------- |
| 2 weights      | ~40 KB      | Minimal          |
| 4 weights      | ~80 KB      | Acceptable       |
| 6 weights      | ~120 KB     | Monitor          |
| 8+ weights     | ~160 KB+    | Too many, reduce |

### Optimal Loading in Astro

```html
<!-- Preconnect for fastest loading -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Outfit:wght@500;600;700&display=swap"
  rel="stylesheet"
/>
```

Use `font-display: swap` to prevent FOIT (Flash of Invisible Text).

For variable fonts (preferred for Astro projects):

```html
<!-- Variable fonts — single file, all weights -->
<link
  href="https://fonts.googleapis.com/css2?family=Inter:wght@100..900&family=Outfit:wght@100..900&display=swap"
  rel="stylesheet"
/>
```

```javascript
// tailwind.config.mjs
fontFamily: {
  heading: ['Outfit Variable', 'system-ui', 'sans-serif'],
  body:    ['Inter Variable', 'system-ui', 'sans-serif'],
},
```
