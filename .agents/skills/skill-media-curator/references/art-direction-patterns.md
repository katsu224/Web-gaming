# Art Direction Patterns

## Composition Templates by Section

### 1. Hero — Full Width with Text Overlay

```
┌─────────────────────────────────────────┐
│ ████████████████████                    │
│ █ H1: Bold Headline █                  │
│ ████████████████████                    │
│ Subtitle text here                      │
│ [  CTA Button  ]                        │
│                                         │
│              ░░░░░░░ Subject ░░░░░░░    │
│              ░░░░░░░░░░░░░░░░░░░░░░░    │
└─────────────────────────────────────────┘

Requirements:
  - Left 40% must be background/negative space (text zone)
  - Subject positioned right or bottom
  - Dark overlay on text zone if image is light
  - Minimum contrast ratio 4.5:1 between text and overlay
```

### 2. Hero — Split (Image + Content)

```
┌──────────────────┬──────────────────────┐
│                  │                      │
│   H1: Headline   │  ░░░░░░░░░░░░░░░░  │
│   Subtitle        │  ░░░ Image ░░░░░  │
│   [CTA Button]   │  ░░░░░░░░░░░░░░░░  │
│                  │                      │
└──────────────────┴──────────────────────┘

Requirements:
  - Image fills right 50% completely
  - No text overlay needed (clean separation)
  - Image subject centered within its half
  - object-fit: cover with object-position: center
```

### 3. Services — Icon/Image + Text Grid

```
┌───────────┬───────────┬───────────┐
│  ░Image░  │  ░Image░  │  ░Image░  │
│           │           │           │
│  Service  │  Service  │  Service  │
│  Title    │  Title    │  Title    │
│  Desc...  │  Desc...  │  Desc...  │
└───────────┴───────────┴───────────┘

Requirements:
  - All images same aspect ratio (4:3 or 1:1)
  - Consistent treatment (same filter/saturation)
  - Subject centered, simple background
  - No text overlay on images
```

### 4. About — Asymmetric Layout

```
┌────────────────────────────────────────┐
│  ░░░░░░░░░░░░░░░░                     │
│  ░░░ Large ░░░░░░  H2: About Us       │
│  ░░░ Photo ░░░░░░                     │
│  ░░░░░░░░░░░░░░░░  Paragraph text     │
│  ░░░░░░░░░░░░░░░░  continues here     │
│                     with story...      │
│                    ┌─────────┐         │
│   Stats row        │ Accent  │         │
│   100+ | 98% | 5y  │ Photo   │         │
│                    └─────────┘         │
└────────────────────────────────────────┘

Requirements:
  - Main photo: team or workspace, eye-level, natural
  - Accent photo: detail shot, different angle
  - Both share same color treatment
```

## Overlay CSS Recipes

### Gradient Overlays

```css
/* Left-to-right (text on left) */
.overlay-left {
  background: linear-gradient(
    to right,
    rgba(0, 0, 0, 0.75) 0%,
    rgba(0, 0, 0, 0.4) 40%,
    transparent 70%
  );
}

/* Bottom-to-top (text at bottom) */
.overlay-bottom {
  background: linear-gradient(
    to top,
    rgba(0, 0, 0, 0.8) 0%,
    rgba(0, 0, 0, 0.3) 40%,
    transparent 70%
  );
}

/* Radial center (text centered) */
.overlay-center {
  background: radial-gradient(
    ellipse at center,
    rgba(0, 0, 0, 0.6) 0%,
    rgba(0, 0, 0, 0.2) 70%
  );
}

/* Brand color overlay */
.overlay-brand {
  background: linear-gradient(
    135deg,
    rgba(var(--color-primary-rgb), 0.85) 0%,
    rgba(var(--color-primary-rgb), 0.4) 100%
  );
}
```

### Frosted Glass

```css
.frosted-card {
  backdrop-filter: blur(12px) saturate(1.5);
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 16px;
}

/* Dark variant */
.frosted-card-dark {
  backdrop-filter: blur(12px) saturate(1.2);
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
}
```

## Focal Point Positioning

### CSS Object Position

```css
/* When the face/subject is at different positions */
.focal-center {
  object-position: center center;
}
.focal-top {
  object-position: center 20%;
}
.focal-bottom {
  object-position: center 80%;
}
.focal-left {
  object-position: 30% center;
}
.focal-right {
  object-position: 70% center;
}

/* For hero with subject on right, text on left */
.hero-image {
  object-fit: cover;
  object-position: 70% center; /* Push subject right */
}
```

### Responsive Focal Point

```astro
---
interface Props {
  src: string;
  alt: string;
  focalPoint?: { x: number; y: number }; // 0-100 percentage
}

const { src, alt, focalPoint = { x: 50, y: 50 } } = Astro.props;
---

<img
  src={src}
  alt={alt}
  class="w-full h-full object-cover"
  style={`object-position: ${focalPoint.x}% ${focalPoint.y}%`}
/>
```

## Cohesive Treatment Presets

```css
/* Preset: Luxury */
.treatment-luxury img {
  filter: contrast(1.08) saturate(0.9) brightness(0.95);
}

/* Preset: Fresh */
.treatment-fresh img {
  filter: saturate(1.15) brightness(1.05);
}

/* Preset: Moody */
.treatment-moody img {
  filter: contrast(1.15) saturate(0.8) brightness(0.85);
}

/* Preset: Vintage */
.treatment-vintage img {
  filter: sepia(0.2) saturate(0.85) contrast(1.05);
}

/* Preset: Clean */
.treatment-clean img {
  filter: saturate(0.95) brightness(1.03) contrast(1.02);
}
```
