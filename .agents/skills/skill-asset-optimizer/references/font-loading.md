# Font Loading Strategies

## Font-Display Values

| Value      | Behavior                                           | Best For                                 |
| ---------- | -------------------------------------------------- | ---------------------------------------- |
| `swap`     | Show fallback immediately, swap when font loads    | **Default choice** — body text, headings |
| `optional` | Show fallback, only swap if font loads in ~100ms   | Slow connections, non-critical fonts     |
| `block`    | Hide text for 3s, then show fallback               | Icon fonts (prevents wrong glyphs)       |
| `fallback` | Short block (100ms), then fallback, swap within 3s | Good compromise                          |
| `auto`     | Browser decides                                    | Never use — inconsistent                 |

**Recommendation**: Use `swap` for all text fonts. Use `optional` for secondary/decorative fonts.

## Fontsource Setup Patterns

### Pattern 1: Variable Font (Recommended)

```typescript
// Single import = all weights, all styles
import "@fontsource-variable/inter";

// CSS usage:
// font-family: 'Inter Variable', sans-serif;
// font-weight: 100 900;  /* Any weight in range */
```

File size: ~30-50KB (one WOFF2 file for all weights).

### Pattern 2: Specific Weights (Smaller if few weights needed)

```typescript
import "@fontsource/playfair-display/400.css";
import "@fontsource/playfair-display/700.css";
// Only 2 weights loaded
```

File size: ~15-20KB per weight.

### Pattern 3: With Italic

```typescript
import "@fontsource-variable/inter";
import "@fontsource-variable/inter/wght-italic.css";
// Variable font + italic axis
```

## Preloading Critical Fonts

Preload fonts used in the LCP element (usually hero heading):

```astro
<!-- In MainLayout.astro <head> -->
<!-- Find the actual path after first build in dist/_astro/ -->
<link
  rel="preload"
  href="/fonts/inter-variable-latin.woff2"
  as="font"
  type="font/woff2"
  crossorigin="anonymous"
/>
```

### How to Find the Font File Path

```bash
# After building, find the font files:
npx astro build
# Look in dist/_astro/ for .woff2 files
# Or check Network tab in DevTools
```

## Fallback Font Stack

Design system-safe fallback stacks that minimize layout shift:

```css
:root {
  /* Sans-serif stack */
  --font-sans:
    "Inter Variable", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI",
    Roboto, "Helvetica Neue", Arial, sans-serif;

  /* Heading stack */
  --font-heading:
    "Outfit Variable", "Outfit", -apple-system, BlinkMacSystemFont, "Segoe UI",
    Roboto, sans-serif;

  /* Serif stack */
  --font-serif: "Playfair Display", Georgia, "Times New Roman", serif;

  /* Monospace stack */
  --font-mono:
    "JetBrains Mono", "Fira Code", "Cascadia Code", "SF Mono", Consolas,
    monospace;
}
```

## Font Metrics Override (Advanced CLS Fix)

Match fallback font metrics to custom font for zero CLS:

```css
/* Adjust system font to match Inter's metrics */
@font-face {
  font-family: "Inter Fallback";
  src: local("Arial");
  ascent-override: 90%;
  descent-override: 22%;
  line-gap-override: 0%;
  size-adjust: 107%;
}

:root {
  --font-sans: "Inter Variable", "Inter Fallback", sans-serif;
}
```

### Using @next/font Approach (Manual)

```
1. Load custom font
2. Identify closest system font (Arial for Inter, Georgia for Playfair)
3. Measure: ascent, descent, line-gap, size difference
4. Apply overrides via @font-face
5. Result: near-zero CLS when font swaps
```

## Common Font Combinations (Fontsource Packages)

| Vibe           | Heading          | Body          | Install Commands                                                          |
| -------------- | ---------------- | ------------- | ------------------------------------------------------------------------- |
| Modern/Clean   | Outfit           | Inter         | `npm i @fontsource-variable/outfit @fontsource-variable/inter`            |
| Elegant/Luxury | Playfair Display | DM Sans       | `npm i @fontsource/playfair-display @fontsource-variable/dm-sans`         |
| Bold/Creative  | Space Grotesk    | Work Sans     | `npm i @fontsource-variable/space-grotesk @fontsource-variable/work-sans` |
| Warm/Editorial | Fraunces         | Source Sans 3 | `npm i @fontsource-variable/fraunces @fontsource-variable/source-sans-3`  |
| Minimal/Tech   | Geist            | Geist Mono    | `npm i @fontsource/geist-sans @fontsource/geist-mono`                     |

## Performance Verification

```bash
# Check no external font requests:
# 1. Open DevTools > Network
# 2. Filter by "Font"
# 3. Verify all fonts served from same origin (localhost / your domain)
# 4. No requests to fonts.googleapis.com or fonts.gstatic.com

# Check total font weight:
# 1. DevTools > Network > Filter "Font"
# 2. Sum all transferred sizes
# 3. Target: < 100KB total
```
