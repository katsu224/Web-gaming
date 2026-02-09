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
Step -2: 1rem / 1.250^2 = 0.64rem (10.24px) -> --text-xs
Step -1: 1rem / 1.250   = 0.80rem (12.80px) -> --text-sm
Step  0: 1rem            = 1.00rem (16.00px) -> --text-base
Step  1: 1rem * 1.250    = 1.25rem (20.00px) -> --text-lg
Step  2: 1rem * 1.250^2  = 1.56rem (25.00px) -> --text-xl
Step  3: 1rem * 1.250^3  = 1.95rem (31.25px) -> --text-2xl
Step  4: 1rem * 1.250^4  = 2.44rem (39.06px) -> --text-3xl
Step  5: 1rem * 1.250^5  = 3.05rem (48.83px) -> --text-4xl
Step  6: 1rem * 1.250^6  = 3.81rem (61.04px) -> --text-5xl
```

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

### Worked Example: Hero Heading

```
Want: 36px at 320px viewport, 72px at 1280px viewport
MIN = 2.25rem, MAX = 4.5rem

SLOPE = (4.5 - 2.25) / 9.6 = 0.234vw -> ~2.34vw
INTERCEPT = 2.25 - (2.34 / 100 * 20) = 2.25 - 0.468 = 1.78rem

Result: clamp(2.25rem, 1.78rem + 2.34vw, 4.5rem)

Simplified (approximate): clamp(2.25rem, 1.6rem + 3.2vw, 4.5rem)
```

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

Use `font-display: swap` to prevent FOIT (Flash of Invisible Text).
