---
name: skill-media-curator
description: Search, select, and place visually coherent images for landing pages. Handles contextual image sourcing (matching niche + color palette), smart placeholders during development, automatic alt-text generation, and art direction (negative space for text overlays). Use when selecting images for sections, creating placeholder strategies, writing alt text, or ensuring visual coherence across the page. Triggers on requests like "find images for this section", "add placeholder images", "write alt text", "find a hero image with space for text", "source images for real estate landing", "replace placeholders with real images".
---

# Skill Media Curator (El Curador de Activos)

Every image earns its place. Contextually relevant, palette-aligned, accessible, and composed for purpose.

## Core Principles

1. **Contextual Relevance**: Images match the niche, not just the slot — real estate gets homes, not generic offices.
2. **Smart Placeholders**: No empty boxes — development uses sized, categorized placeholders that preview the final vibe.
3. **Alt-Text**: Every image has a descriptive, SEO-optimized alt text — no "image1.jpg".
4. **Art Direction**: Hero images have negative space for text. Content images don't fight the copy.

## 1. Contextual Image Selection

### Niche→Image Mapping

| Niche              | Image Categories                                     | Mood                             | Avoid                          |
| ------------------ | ---------------------------------------------------- | -------------------------------- | ------------------------------ |
| Hotel / Tourism    | Rooms, lobbies, landscapes, pools, dining            | Warm, aspirational, spacious     | Generic stock, corporate       |
| Real Estate        | Homes (exterior + interior), neighborhoods, families | Welcoming, bright, natural light | Empty rooms, construction      |
| Restaurant         | Plated dishes, ambiance, chefs, ingredients          | Appetizing, warm tones, cozy     | Overhead shots of empty tables |
| Health / Clinic    | Smiling doctors, clean facilities, patients          | Trust, calm, professional        | Cold clinical, stock medical   |
| Tech / SaaS        | Dashboard mockups, team collaboration, abstract      | Modern, clean, innovative        | Cliché handshake, cheesy stock |
| Fitness / Wellness | Active people, nature, equipment, tranquil           | Energy or serenity (match brand) | Overly muscular/intimidating   |
| Legal / Finance    | Professionals, offices, handshakes, documents        | Trustworthy, stable, confident   | Gavels, money piles (cliché)   |
| Education          | Students, classrooms, books, graduation              | Diverse, engaged, inspiring      | Bored faces, empty classrooms  |
| E-commerce         | Products (styled), lifestyle shots, unboxing         | Aspirational, detailed, clean    | White-background-only catalog  |

### Color Palette Matching

```
When selecting images:

1. Extract the brand's primary and secondary colors (from skill-visual-analyzer)
2. Search for images where the dominant tones complement the palette:
   - Warm palette (golds, terracottas) → sunset landscapes, warm interiors
   - Cool palette (blues, teals) → ocean, modern architecture, sky
   - Earth palette (greens, browns) → nature, wood, organic
   - Dark palette (navy, charcoal) → night scenes, dark interiors, moody
   - Pastel palette → soft lighting, minimal compositions, airy

3. Avoid images that clash with the brand palette:
   - E.g., neon-lit photo on a minimalist pastel brand
   - E.g., dark moody photo on a bright playful brand
```

### Image Selection Checklist (Per Image)

```
[ ] Matches the niche (not generic stock)
[ ] Color tones complement the brand palette
[ ] Resolution sufficient for intended display size
[ ] No watermarks or copyright issues
[ ] Culturally appropriate for target audience
[ ] Includes diverse representation where applicable
[ ] Licensed correctly (Unsplash = free, Pexels = free, Shutterstock = paid)
```

## 2. Smart Placeholders

### Development Placeholder Strategy

Never show broken images or empty boxes. Use sized, categorized placeholders:

### Unsplash Source (Real Photos)

```html
<!-- Sized + categorized placeholder with real photography -->
<img
  src="https://images.unsplash.com/photo-SPECIFIC-ID?w=800&h=600&fit=crop"
  alt="[Description of intended final image]"
  width="800"
  height="600"
  loading="lazy"
/>

<!-- By search query (less predictable but quick) -->
<!-- Note: Unsplash Source API was deprecated; use Unsplash API instead -->
```

### Unsplash API (Recommended for Production)

```typescript
// src/utils/unsplash.ts
const UNSPLASH_ACCESS_KEY = import.meta.env.UNSPLASH_ACCESS_KEY;

interface UnsplashPhoto {
  id: string;
  urls: {
    raw: string;
    full: string;
    regular: string;
    small: string;
    thumb: string;
  };
  alt_description: string;
  width: number;
  height: number;
  user: { name: string; links: { html: string } };
}

export async function searchPhotos(
  query: string,
  perPage = 5,
  orientation: "landscape" | "portrait" | "squarish" = "landscape",
): Promise<UnsplashPhoto[]> {
  const url = new URL("https://api.unsplash.com/search/photos");
  url.searchParams.set("query", query);
  url.searchParams.set("per_page", String(perPage));
  url.searchParams.set("orientation", orientation);

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}` },
  });

  const data = await res.json();
  return data.results;
}

// Usage:
// const hotelPhotos = await searchPhotos('luxury hotel cusco', 5, 'landscape');
```

### Placehold.co (Geometric Placeholders)

```html
<!-- Simple colored placeholder with text -->
<img
  src="https://placehold.co/800x600/1a1a2e/e94560?text=Hero+Image"
  alt="Placeholder for hero image"
  width="800"
  height="600"
/>

<!-- Match brand colors -->
<img
  src="https://placehold.co/400x300/F5F0EB/2C1810?text=Service+1"
  alt="Placeholder for service image"
  width="400"
  height="300"
/>
```

### Placeholder Sizing Guide

| Section            | Dimensions | Aspect Ratio | Placeholder Type         |
| ------------------ | ---------- | ------------ | ------------------------ |
| Hero (full-width)  | 1920×1080  | 16:9         | Unsplash landscape       |
| Hero (split)       | 960×1080   | ~9:10        | Unsplash portrait        |
| Service card       | 400×300    | 4:3          | Placehold.co or Unsplash |
| Testimonial avatar | 80×80      | 1:1          | Placehold.co circle      |
| Team member        | 400×500    | 4:5          | Unsplash portrait        |
| Gallery item       | 600×400    | 3:2          | Unsplash landscape       |
| Blog thumbnail     | 800×450    | 16:9         | Unsplash landscape       |
| Logo               | 200×60     | varied       | SVG or Placehold.co      |
| OG Image           | 1200×630   | ~1.91:1      | Custom or Unsplash       |

### Placeholder → Production Transition

```astro
---
// Pattern: check for real image, fall back to placeholder
interface Props {
  src?: string;
  placeholder?: string;
  alt: string;
  width: number;
  height: number;
}

const { src, placeholder, alt, width, height } = Astro.props;

const imageSrc = src
  ?? placeholder
  ?? `https://placehold.co/${width}x${height}/1a1a2e/e94560?text=${encodeURIComponent(alt)}`;
---

<img
  src={imageSrc}
  alt={alt}
  width={width}
  height={height}
  loading="lazy"
  class="w-full h-auto object-cover rounded-lg"
/>
```

## 3. Automatic Alt-Text Generation

### Alt-Text Formula

```
Pattern: [Subject] + [Action/State] + [Context/Location]

Examples:
  ✗ "image1.jpg"
  ✗ "photo"
  ✗ "hotel"

  ✓ "Luxury suite with king bed and panoramic mountain views"
  ✓ "Chef preparing a signature dish in the open kitchen"
  ✓ "Couple relaxing by the infinity pool overlooking the valley"
  ✓ "Modern living room with floor-to-ceiling windows and natural light"
```

### Alt-Text Rules

```
DO:
  ✓ Be specific: "Golden retriever playing in autumn leaves" not "Dog"
  ✓ Include relevant keywords naturally (SEO benefit)
  ✓ Describe the emotion/mood if relevant to conversion
  ✓ Keep to 125 characters max (screen reader cutoff)
  ✓ Start with the most important information

DON'T:
  ✗ Start with "Image of..." or "Photo of..." (redundant)
  ✗ Stuff keywords: "hotel cusco hotel peru cusco hotel"
  ✗ Use filenames: "IMG_2847.jpg"
  ✗ Leave empty (except for purely decorative images)
  ✗ Describe the image container or layout
```

### Alt-Text by Section

| Section      | Alt-Text Focus              | Example                                                     |
| ------------ | --------------------------- | ----------------------------------------------------------- |
| Hero         | Emotion + setting           | "Mountain sunset over the Sacred Valley with golden light"  |
| Services     | What the service looks like | "Web designer reviewing wireframes on a large monitor"      |
| Team         | Person + role               | "Sarah Martinez, Lead Developer, smiling in the office"     |
| Testimonials | Person (if avatar)          | "Carlos Ruiz, CEO of TechStart"                             |
| Gallery      | Scene + details             | "Rooftop terrace with dining setup overlooking the city"    |
| Products     | Product + key feature       | "Handcrafted leather bag in cognac brown with brass buckle" |

### Decorative vs Informative Images

```html
<!-- INFORMATIVE: describes content → needs alt text -->
<img src="team.jpg" alt="Our development team collaborating in the office" />

<!-- DECORATIVE: visual flair only → empty alt + aria-hidden -->
<img src="divider.svg" alt="" aria-hidden="true" />
<img src="bg-pattern.png" alt="" aria-hidden="true" />
```

## 4. Art Direction

### Hero Section: Negative Space

Images for hero sections MUST have clear space for text overlay:

```
GOOD compositions for hero:
  ✓ Subject on the right, text safe zone on the left
  ✓ Subject at bottom, text safe zone at top
  ✓ Soft, blurred background with central text area
  ✓ Aerial/landscape with natural sky space
  ✓ Dark/dimmed images with light text safely readable

BAD compositions for hero:
  ✗ Centered subject with no breathing room
  ✗ Busy patterns across the entire image
  ✗ High-contrast details where text would go
  ✗ Faces in the text overlay zone (uncomfortable)
```

### Text Overlay Safety

```css
/* Ensure text is always readable over images */
.hero-overlay {
  /* Gradient overlay for text readability */
  background: linear-gradient(
    to right,
    rgba(0, 0, 0, 0.7) 0%,
    rgba(0, 0, 0, 0.3) 50%,
    transparent 100%
  );
}

/* Alternative: full dark overlay */
.hero-overlay-full {
  background: rgba(0, 0, 0, 0.45);
}

/* Alternative: frosted glass for modern look */
.hero-overlay-glass {
  backdrop-filter: blur(8px);
  background: rgba(255, 255, 255, 0.1);
}
```

### Composition Rules by Section

| Section      | Composition                  | Orientation         | Notes                      |
| ------------ | ---------------------------- | ------------------- | -------------------------- |
| Hero         | Negative space for text      | Landscape 16:9      | Subject off-center         |
| About        | Person/team looking forward  | Landscape or square | Eye-level, approachable    |
| Services     | Close-up of the work/product | Square 1:1 or 4:3   | Clean background           |
| Testimonials | Headshot/avatar              | Square 1:1          | Consistent framing         |
| Gallery      | Varied but cohesive          | Mixed               | Consistent color treatment |
| Contact      | Welcoming/inviting           | Landscape           | Warm tones                 |

### Image Treatment for Cohesion

```css
/* Apply consistent filter to unify different image sources */
.cohesive-images img {
  filter: saturate(0.9) contrast(1.05);
}

/* Sepia-warm for luxury brands */
.warm-treatment img {
  filter: sepia(0.1) saturate(1.1) brightness(1.02);
}

/* Cool-modern for tech brands */
.cool-treatment img {
  filter: saturate(0.85) brightness(1.05) hue-rotate(-5deg);
}

/* B&W accent for minimalist brands */
.minimal-treatment img {
  filter: grayscale(0.8) contrast(1.1);
}
```

## Resources

- **[image-sources.md](references/image-sources.md)**: Free and premium image APIs, search query optimization, and attribution requirements.
- **[art-direction-patterns.md](references/art-direction-patterns.md)**: Composition templates per section type, overlay CSS recipes, and focal point positioning.
