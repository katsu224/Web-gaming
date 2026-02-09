# Image Pipeline

## Upload → Production Workflow

```
1. RECEIVE: Raw image from designer/client
   └── Format: PNG, JPEG, TIFF, or screenshot

2. ANALYZE: Check dimensions and purpose
   └── Hero (1920x1080)? Content (800x600)? Avatar (200x200)?

3. OPTIMIZE SOURCE: Resize to maximum needed dimension
   └── Never serve 4000px image for 1200px display
   └── Keep original in /raw/ (not committed to git)

4. PLACE: Put in src/assets/images/
   └── src/assets/images/hero/
   └── src/assets/images/sections/
   └── src/assets/images/team/

5. CONVERT: Astro handles format conversion at build
   └── astro:assets converts to WebP/AVIF automatically
   └── Just specify format="webp" or formats={['avif','webp']}

6. SERVE: Production build outputs optimized files
   └── /_astro/hero-image.abc123.webp
   └── With hashed filenames for cache busting
```

## Format Selection Logic

```
Is it a logo, icon, or illustration with flat colors?
  └── YES → Use SVG (vector, infinitely scalable)
  └── NO ↓

Is it a photograph or complex image?
  └── YES ↓

Does the project target modern browsers only?
  └── YES → Use AVIF primary, WebP fallback
  └── NO → Use WebP primary, JPEG fallback

Is it animated?
  └── YES → Use MP4 video (not GIF!) or animated WebP
  └── NO → Static format as above
```

## Responsive Breakpoint Strategy

### Standard Breakpoints

```
Mobile:   400px  (small phones)
Tablet:   800px  (tablets, landscape phones)
Desktop:  1200px (standard desktop)
Wide:     1600px (wide screens, optional)
```

### When to Use Each Width

| Image Context            | Widths               | sizes Attribute                                              |
| ------------------------ | -------------------- | ------------------------------------------------------------ |
| Full-width hero          | 400, 800, 1200, 1600 | `100vw`                                                      |
| Content area (max-w-6xl) | 400, 800, 1200       | `(max-width: 640px) 100vw, (max-width: 1024px) 80vw, 1200px` |
| Half-width (50%)         | 400, 600, 800        | `(max-width: 768px) 100vw, 50vw`                             |
| Card thumbnail           | 300, 600             | `(max-width: 768px) 100vw, 33vw`                             |
| Avatar                   | 64, 128              | `64px` (fixed, no responsive)                                |

### Implementation

```astro
---
import { Picture } from 'astro:assets';
import heroImg from '@assets/images/hero/main.jpg';
---

<!-- Full-width hero with all breakpoints -->
<Picture
  src={heroImg}
  formats={['avif', 'webp']}
  widths={[400, 800, 1200, 1600]}
  sizes="100vw"
  alt="Hero banner showing our product"
  loading="eager"
  fetchpriority="high"
  class="w-full h-auto object-cover"
/>
```

## Batch Processing (Build Script)

```bash
# Optional: pre-optimize source images before Astro build
# Uses sharp CLI for batch processing

# Install sharp-cli
npm install -D sharp-cli

# Resize all images in raw/ to max 1920px wide, output to src/assets/
npx sharp --input "raw/**/*.{jpg,png}" --output "src/assets/images/" resize 1920 --withoutEnlargement

# Convert to WebP manually (if needed outside Astro)
npx sharp --input "src/assets/images/**/*.jpg" --output "public/images/" --format webp --quality 80
```

## File Size Budget

| Image Type           | Max Size (WebP) | Max Size (AVIF) |
| -------------------- | --------------- | --------------- |
| Hero (1920px)        | 200KB           | 150KB           |
| Content (800px)      | 80KB            | 60KB            |
| Thumbnail (400px)    | 30KB            | 20KB            |
| Avatar (128px)       | 10KB            | 8KB             |
| Total page (initial) | < 500KB         | < 400KB         |
