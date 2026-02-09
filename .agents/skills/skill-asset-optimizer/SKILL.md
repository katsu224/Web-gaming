---
name: skill-asset-optimizer
description: Optimize media assets and typography loading for maximum performance. Use when configuring image optimization (WebP/AVIF conversion), preventing CLS with Unpic for external images, setting up local font hosting with Fontsource (eliminating Google Fonts requests), or auditing asset performance. Triggers on requests like "optimize images", "fix layout shift", "set up local fonts", "convert to webp", "reduce page weight", "configure Unpic", "install Fontsource".
---

# Skill Asset Optimizer (Ingeniero de Carga)

Manage media and typography for zero layout shift, minimum payload, and maximum privacy.

## Core Principles

1. **Modern Formats**: All images served as WebP/AVIF. No raw PNG/JPEG in production.
2. **CLS Prevention**: Every image has explicit dimensions. Unpic handles external images.
3. **Local Font Hosting**: Fontsource eliminates Google Fonts network requests for faster load and GDPR compliance.

## 1. Image Optimization with Astro

### Local Images (astro:assets)

```astro
---
import { Image, Picture } from 'astro:assets';
import heroImage from '@assets/images/hero.jpg';
---

<!-- Single format (WebP) -->
<Image
  src={heroImage}
  alt="Hero banner"
  width={1200}
  height={600}
  format="webp"
  quality={80}
  loading="eager"
  fetchpriority="high"
/>

<!-- Multi-format with fallback (AVIF > WebP > JPEG) -->
<Picture
  src={heroImage}
  formats={['avif', 'webp']}
  alt="Hero banner"
  width={1200}
  height={600}
  loading="eager"
  fetchpriority="high"
/>
```

### Image Quality Guide

| Use Case        | Format      | Quality | Reasoning                      |
| --------------- | ----------- | ------- | ------------------------------ |
| Hero / LCP      | AVIF + WebP | 80      | Visible first, quality matters |
| Content images  | WebP        | 75      | Good balance                   |
| Thumbnails      | WebP        | 70      | Small display, smaller file    |
| Decorative / BG | WebP        | 60      | Quality less critical          |
| Icons / logos   | SVG         | N/A     | Vector, infinitely scalable    |

### Responsive Images

```astro
---
import { Picture } from 'astro:assets';
import aboutImage from '@assets/images/about.jpg';
---

<Picture
  src={aboutImage}
  formats={['avif', 'webp']}
  widths={[400, 800, 1200]}
  sizes="(max-width: 640px) 400px, (max-width: 1024px) 800px, 1200px"
  alt="About our company"
  loading="lazy"
/>
```

Output generates `<picture>` with multiple `<source>` elements and `srcset`.

## 2. External Images with Unpic

### Why Unpic

External images (from CMS, CDN, APIs) arrive without dimensions. This causes **CLS** (Cumulative Layout Shift). Unpic:

- Automatically detects image CDN and applies optimization
- Enforces `width` and `height` to prevent layout shift
- Generates responsive `srcset` automatically
- Zero runtime JS

### Installation

```bash
npx astro add @unpic/astro
```

### Usage

```astro
---
import { Image } from '@unpic/astro';
---

<!-- External image with CLS prevention -->
<Image
  src="https://cdn.example.com/photos/hotel-lobby.jpg"
  alt="Hotel lobby"
  width={800}
  height={600}
  layout="constrained"
  loading="lazy"
/>

<!-- Full-width hero -->
<Image
  src="https://cdn.example.com/photos/hero.jpg"
  alt="Hero banner"
  width={1920}
  height={1080}
  layout="fullWidth"
  loading="eager"
  priority
/>

<!-- Fixed-size avatar -->
<Image
  src="https://cdn.example.com/avatars/user.jpg"
  alt="User avatar"
  width={64}
  height={64}
  layout="fixed"
  loading="lazy"
/>
```

### Layout Modes

| Layout        | Behavior                                       | Use Case              |
| ------------- | ---------------------------------------------- | --------------------- |
| `constrained` | Max width = specified, responsive below        | Content images        |
| `fullWidth`   | Always 100% container width, responsive height | Hero, banners         |
| `fixed`       | Exact width/height, no responsiveness          | Avatars, icons, logos |

### Supported CDNs (auto-detected)

Unpic automatically optimizes URLs from: Cloudinary, Imgix, Contentful, Sanity, Shopify, WordPress, Vercel, Bunny CDN, Cloudflare Images, and 20+ more.

### CLS Prevention Rules

```
For EVERY image on the page:
  [ ] Has explicit width AND height attributes
  [ ] Uses aspect-ratio CSS as fallback
  [ ] Container has min-height matching expected image
  [ ] loading="lazy" images below fold don't shift content when loaded
  [ ] Verify: CLS < 0.1 in Lighthouse
```

### Aspect Ratio CSS Fallback

```css
/* For images that might load slowly */
.image-container {
  position: relative;
  aspect-ratio: 16 / 9; /* Reserves space before image loads */
  background-color: var(--color-bg-alt); /* Placeholder color */
  overflow: hidden;
}

.image-container img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
```

## 3. Local Font Hosting with Fontsource

### Why Not Google Fonts CDN

| Issue            | Google Fonts CDN                      | Fontsource (Local)            |
| ---------------- | ------------------------------------- | ----------------------------- |
| Network requests | 2+ external requests                  | 0 external requests           |
| Privacy (GDPR)   | Sends user IP to Google               | No data sent anywhere         |
| Loading speed    | Depends on CDN latency                | Served from same origin       |
| Caching          | Shared cache eliminated in Chrome 86+ | Same-origin cache works       |
| Availability     | Depends on Google uptime              | Self-hosted, always available |
| Font-display     | Can't fully control                   | Full control                  |

### Installation

```bash
# Install specific fonts
npm install @fontsource-variable/inter
npm install @fontsource-variable/outfit

# For non-variable fonts (specific weights)
npm install @fontsource/inter
npm install @fontsource/playfair-display
```

### Setup in Astro Layout

```astro
---
// src/layouts/MainLayout.astro

// Variable fonts (recommended — single file, all weights)
import '@fontsource-variable/inter';
import '@fontsource-variable/outfit';
---

<html lang="es">
<head>
  <!-- No external font links needed! -->
  <style>
    :root {
      --font-sans: 'Inter Variable', 'Inter', system-ui, sans-serif;
      --font-heading: 'Outfit Variable', 'Outfit', system-ui, sans-serif;
    }
  </style>
</head>
<body>
  <slot />
</body>
</html>
```

### Importing Specific Weights Only

```typescript
// If using non-variable font, import only needed weights:
import "@fontsource/inter/400.css"; // Regular
import "@fontsource/inter/500.css"; // Medium
import "@fontsource/inter/600.css"; // Semibold
import "@fontsource/inter/700.css"; // Bold

// Each weight adds ~15-20KB (WOFF2)
// Variable font: single ~30-50KB file for ALL weights
```

### Tailwind Config for Local Fonts

```javascript
// tailwind.config.mjs
export default {
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter Variable", "Inter", "system-ui", "sans-serif"],
        heading: ["Outfit Variable", "Outfit", "system-ui", "sans-serif"],
      },
    },
  },
};
```

### Font Performance Best Practices

```css
/* Ensure font-display: swap to prevent FOIT */
@font-face {
  font-family: "Inter Variable";
  font-display: swap; /* Show fallback immediately, swap when loaded */
}

/* Fontsource already sets font-display: swap by default */

/* Preload critical fonts in <head> for LCP text */
```

```astro
<!-- In MainLayout.astro <head>, preload fonts used in hero -->
<link
  rel="preload"
  href="/_astro/inter-variable.woff2"
  as="font"
  type="font/woff2"
  crossorigin
/>
```

## 4. Asset Audit Checklist

```
Images:
  [ ] All images converted to WebP or AVIF
  [ ] No raw PNG/JPEG served in production (except favicons/OG)
  [ ] Every image has explicit width and height
  [ ] Hero/LCP image: loading="eager", fetchpriority="high"
  [ ] Below-fold images: loading="lazy"
  [ ] Responsive srcset for images > 400px wide
  [ ] Total image payload < 500KB on initial load
  [ ] CLS < 0.1 (Lighthouse)

Fonts:
  [ ] Fontsource installed (no Google Fonts CDN links)
  [ ] Variable fonts used where available
  [ ] Maximum 2 font families
  [ ] Maximum 5 weight files loaded
  [ ] font-display: swap configured
  [ ] Critical font preloaded in <head>
  [ ] Total font payload < 100KB

Overall:
  [ ] LCP < 2.5s
  [ ] Total page weight < 1MB (initial load)
  [ ] No external font requests in Network tab
  [ ] No CLS from images or fonts
```

## Resources

- **[image-pipeline.md](references/image-pipeline.md)**: Image processing workflow from upload to production, format selection logic, and responsive breakpoints.
- **[font-loading.md](references/font-loading.md)**: Font loading strategies (swap/optional/block), preloading patterns, and fallback stack configuration.
