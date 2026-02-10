---
name: skill-astro-ui-builder
description: Implement Astro landing page UI with Tailwind CSS following strict design system rules. Use when building page sections, creating components, writing Astro templates, or converting designs into code. Enforces utility-first Tailwind without arbitrary values, semantic HTML (no div-soup), and performance-first image loading. Triggers on requests like "build the hero section", "create a card component", "implement this design in Astro", "code the landing page sections".
---

# Skill Astro UI Builder (Constructor Core)

Implement the interface using Astro + Tailwind. Every component follows the design system, uses semantic HTML, and optimizes for Core Web Vitals.

## Core Rules

1. **No arbitrary values** — Use only design system tokens in Tailwind. Never `text-[17px]` or `bg-[#abc123]`.
2. **Semantic HTML** — Use `<main>`, `<section>`, `<article>`, `<nav>`, `<aside>`, `<header>`, `<footer>`. Never div-soup.
3. **Performance first** — LCP image gets `loading="eager"`, everything else `loading="lazy"`.

## Implementation Workflow

1. Identify what section/component to build
2. Determine: `.astro` (static) or `.tsx/.svelte` (interactive)?
3. Choose semantic HTML structure
4. Apply Tailwind classes from the design system only
5. Handle images with correct loading strategy
6. Verify accessibility (alt text, ARIA, contrast)

## 1. Semantic HTML Structure

### Page Layout

```astro
---
import MainLayout from '@layouts/MainLayout.astro';
---
<MainLayout title="Home" description="Landing page">
  <main>
    <section id="hero" aria-label="Hero">
      <!-- HeroSection -->
    </section>

    <section id="about" aria-label="About Us">
      <!-- AboutSection -->
    </section>

    <section id="services" aria-label="Our Services">
      <!-- ServicesSection -->
    </section>

    <aside id="testimonials" aria-label="Testimonials">
      <!-- TestimonialsSection -->
    </aside>

    <section id="contact" aria-label="Contact">
      <!-- ContactSection -->
    </section>
  </main>
</MainLayout>
```

### HTML Element Selection

| Content Type                                  | Element                       | NOT this                |
| --------------------------------------------- | ----------------------------- | ----------------------- |
| Page primary content                          | `<main>`                      | `<div class="main">`    |
| Thematic section                              | `<section>` with `aria-label` | `<div class="section">` |
| Navigation                                    | `<nav>`                       | `<div class="nav">`     |
| Independent content (blog post, card)         | `<article>`                   | `<div class="card">`    |
| Supplementary content (testimonials, sidebar) | `<aside>`                     | `<div class="sidebar">` |
| Site header                                   | `<header>`                    | `<div class="header">`  |
| Site footer                                   | `<footer>`                    | `<div class="footer">`  |
| Group of items                                | `<ul>` / `<ol>`               | `<div>` with children   |
| Figures/images with caption                   | `<figure>` + `<figcaption>`   | `<div>` + `<p>`         |
| Time/dates                                    | `<time datetime="...">`       | `<span>`                |

### When `<div>` IS Acceptable

- Purely for layout grouping (flex/grid wrapper with no semantic meaning)
- Container wrapper (`.container`)
- Decorative wrapper (background, overlay)

## 2. Tailwind Utility-First Rules

### ALLOWED: Design System Classes

```astro
<!-- Typography: use scale tokens -->
<h1 class="text-fluid-hero font-heading font-bold">Title</h1>
<p class="text-fluid-base text-text-muted leading-relaxed">Body</p>

<!-- Spacing: use scale tokens -->
<section class="py-16 md:py-24 px-4 md:px-8">
<div class="space-y-6 md:space-y-8">
<div class="gap-4 md:gap-6">

<!-- Colors: use semantic tokens -->
<button class="bg-primary hover:bg-primary-dark text-white">
<div class="bg-bg-alt border border-border">
```

### FORBIDDEN: Arbitrary Values

```astro
<!-- NEVER do this -->
<h1 class="text-[42px]">          <!-- Use text-fluid-hero -->
<div class="p-[13px]">            <!-- Use p-3 or p-4 -->
<div class="bg-[#2563eb]">        <!-- Use bg-primary -->
<div class="w-[847px]">           <!-- Use max-w-4xl or container -->
<div class="mt-[7rem]">           <!-- Use mt-16 or mt-20 -->
<p class="leading-[1.7]">         <!-- Use leading-relaxed -->
<p class="tracking-[0.02em]">     <!-- Use tracking-wide -->
```

### Exception

Arbitrary values are ONLY acceptable when:

- The design token doesn't exist and adding it is impractical (rare)
- Must be documented with a comment: `<!-- Exception: exact brand spec -->`

## 3. Component Patterns

### Section Component Template

```astro
---
// src/components/sections/ServicesSection.astro
interface Props {
  id?: string;
}
const { id = 'services' } = Astro.props;
---

<section id={id} aria-label="Our Services" class="py-16 md:py-24 bg-bg-alt">
  <div class="container mx-auto px-4 md:px-8 max-w-6xl">
    <!-- Section Header -->
    <header class="text-center mb-12 md:mb-16">
      <span class="text-fluid-sm font-medium text-primary uppercase tracking-wider">
        Services
      </span>
      <h2 class="text-fluid-2xl md:text-fluid-3xl font-heading font-bold text-text mt-2">
        What We Offer
      </h2>
      <p class="text-fluid-base text-text-muted mt-4 max-w-2xl mx-auto">
        Description text here
      </p>
    </header>

    <!-- Content Grid -->
    <ul class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 list-none p-0" role="list">
      <li>
        <article class="bg-white rounded-xl p-6 md:p-8 shadow-sm hover:shadow-md transition-shadow">
          <!-- Card content -->
        </article>
      </li>
    </ul>
  </div>
</section>
```

### Atom Component Template (Button)

```astro
---
// src/components/ui/Button.astro
interface Props {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  href?: string;
  class?: string;
}

const { variant = 'primary', size = 'md', href, class: className } = Astro.props;

const baseClasses = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2';

const variants = {
  primary: 'bg-primary hover:bg-primary-dark text-white focus:ring-primary shadow-sm hover:shadow-md',
  secondary: 'bg-white hover:bg-bg-alt text-text border border-border focus:ring-primary',
  ghost: 'hover:bg-bg-alt text-text focus:ring-primary',
};

const sizes = {
  sm: 'text-fluid-sm px-4 py-2',
  md: 'text-fluid-base px-6 py-3',
  lg: 'text-fluid-lg px-8 py-4',
};

const classes = `${baseClasses} ${variants[variant]} ${sizes[size]} ${className || ''}`;
const Tag = href ? 'a' : 'button';
---

<Tag href={href} class={classes}>
  <slot />
</Tag>
```

## 5. Image Performance Strategy

### 5.1 Placeholder Protocol (No Assets Provided)

Si el `architecture-manifest.json` indica `assets_available: "none"` o "stock_only", **NO GENERAR IMÁGENES CON AI**. Usar URLs directas de Unsplash con IDs estables.

```astro
<!-- ✅ USAR: URL pública directa (calidad alta, sin auth) -->
<img
  src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=80"
  alt="Pizza hero background"
  class="w-full h-full object-cover"
  loading="eager"
/>

<!-- ❌ NO USAR: -->
<!-- - placeholders feos (via.placeholder.com) -->
<!-- - rutas locales inexistentes (@assets/images/fake.jpg) -->
<!-- - Prompt a Gemini para hacer imagen -->
```

**Domains permitidos para placeholders:**

- Unsplash (`images.unsplash.com`)
- Pexels (`images.pexels.com`)

**(Nota:** Si usas `<Image />` component de Astro con remote URLs, recuerda avisar para agregar el dominio a `astro.config.mjs` image.domains).

### 5.2 Loading Priority

```astro
---
import { Image } from 'astro:assets';
import heroImage from '@assets/images/hero.jpg';
import aboutImage from '@assets/images/about.jpg';
---

<!-- LCP Image: EAGER loading, high priority -->
<Image
  src={heroImage}
  alt="Descriptive alt text"
  width={1200}
  height={600}
  loading="eager"
  fetchpriority="high"
  format="webp"
  quality={80}
/>

<!-- Below-fold images: LAZY loading -->
<Image
  src={aboutImage}
  alt="Descriptive alt text"
  width={800}
  height={400}
  loading="lazy"
  format="webp"
  quality={75}
/>
```

### Loading Decision Table

| Position              | Component           | Loading | fetchpriority |
| --------------------- | ------------------- | ------- | ------------- |
| Hero background/image | First visible image | `eager` | `high`        |
| Header logo           | Visible on load     | `eager` | `high`        |
| About section image   | Below fold          | `lazy`  | —             |
| Service icons         | Below fold          | `lazy`  | —             |
| Testimonial avatars   | Below fold          | `lazy`  | —             |
| Footer logo           | Far below fold      | `lazy`  | —             |

### Image Format & Quality

```
Format priority:
  1. AVIF (smallest, widest support in modern browsers)
  2. WebP (good compression, universal support)
  3. JPEG (fallback)

Quality settings:
  Hero/LCP images: quality={80} (balance size vs quality)
  Content images: quality={75}
  Thumbnails/avatars: quality={70}
  Decorative/bg: quality={60}
```

## 5. Responsive Patterns

### Mobile-First Breakpoint Strategy

```astro
<!-- Always start mobile, add breakpoints up -->
<div class="
  px-4                          /* mobile */
  md:px-8                       /* tablet */
  lg:px-12                      /* desktop */
">
  <h2 class="
    text-fluid-xl               /* mobile */
    md:text-fluid-2xl           /* tablet */
    lg:text-fluid-3xl           /* desktop */
  ">
```

### Common Responsive Grid Patterns

```astro
<!-- 1 col -> 2 col -> 3 col -->
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

<!-- 1 col -> 2 col (services, features) -->
<div class="grid grid-cols-1 md:grid-cols-2 gap-8">

<!-- Stack -> Side by side (about section) -->
<div class="flex flex-col md:flex-row gap-8 md:gap-12 items-center">

<!-- Full width -> Constrained -->
<div class="w-full max-w-4xl mx-auto">
```

## 6. Accessibility Checklist

Every component must include:

- [ ] `alt` text on all `<img>` (or `alt=""` for decorative)
- [ ] `aria-label` on all `<section>` elements
- [ ] `role="list"` on `<ul>` grids using `list-none`
- [ ] Focus styles visible (`focus:ring-2`)
- [ ] Color contrast >= 4.5:1 for text
- [ ] Skip-to-content link at page top
- [ ] Heading hierarchy (h1 > h2 > h3, no skips)

## Resources

- **[component-patterns.md](references/component-patterns.md)**: Full code templates for every common section type (Hero, About, Services, Testimonials, Contact, CTA, Pricing, FAQ).
- **[tailwind-system.md](references/tailwind-system.md)**: Complete Tailwind config aligned to the design system, with allowed classes reference and forbidden patterns.
