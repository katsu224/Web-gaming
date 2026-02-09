---
name: skill-project-architect
description: Define the complete Astro.js project blueprint and architecture strategy. Use when starting a new Astro project, planning component architecture, deciding rendering strategies (SSG vs SSR vs Hybrid), configuring Island Architecture hydration directives, mapping a Design System with Atomic Design (atoms/molecules/organisms), or setting up scalable configurations (path aliases, tsconfig). Triggers on requests like "create a new Astro project", "architect this landing page", "plan the component structure", "set up the project blueprint".
---

# Skill Project Architect (El Estratega)

Define la Blueprint del proyecto. No solo crea carpetas; decide la estrategia de renderizado y la arquitectura de componentes.

## Architecture Workflow

Building an Astro project involves these strategic decisions:

1. Analyze requirements (content type, interactivity needs, SEO)
2. Choose rendering strategy (SSG/SSR/Hybrid)
3. Map the Design System (Atomic Design)
4. Configure Island Architecture (hydration directives)
5. Scaffold the project structure
6. Configure scalability (path aliases, tsconfig)

## 1. Rendering Strategy Decision

Evaluate each page/route:

| Content Type             | Strategy                      | Rationale                             |
| ------------------------ | ----------------------------- | ------------------------------------- |
| Marketing/Landing pages  | `SSG` (Static)                | Maximum performance, CDN cacheable    |
| Blog posts, docs         | `SSG` with `getStaticPaths()` | Content doesn't change per-request    |
| User dashboards          | `SSR`                         | Requires auth, personalized data      |
| E-commerce product pages | `Hybrid`                      | Static layout + dynamic pricing/stock |

**Default to SSG unless there is a clear reason for SSR.**

```javascript
// astro.config.mjs - Hybrid mode example
export default defineConfig({
  output: "hybrid", // SSG default, opt-in SSR per page
});
```

```astro
// Per-page SSR opt-in (only when needed)
---
export const prerender = false; // This page uses SSR
---
```

## 2. Island Architecture - Hydration Strategy

Minimize JavaScript bundle by choosing the correct hydration directive per component:

| Directive             | When to Use                                                           | JS Impact   |
| --------------------- | --------------------------------------------------------------------- | ----------- |
| _(none)_              | Pure content (headers, text, images, cards)                           | 0 KB        |
| `client:load`         | Must be interactive immediately (nav menus, hero CTAs)                | High        |
| `client:visible`      | Interactive when scrolled into view (carousels, forms, maps)          | Medium      |
| `client:idle`         | Interactive after page load (analytics, chat widgets)                 | Low         |
| `client:media`        | Interactive at specific breakpoints (mobile nav toggle)               | Conditional |
| `client:only="react"` | Never server-rendered, purely client-side (3D viewers, complex state) | High        |

### Decision Tree

```
Is the component purely presentational?
  YES --> No directive (static HTML, 0 KB JS)
  NO  --> Does the user interact with it immediately?
            YES --> client:load
            NO  --> Is it below the fold?
                      YES --> client:visible
                      NO  --> Is it non-critical?
                                YES --> client:idle
                                NO  --> client:load
```

### Example

```astro
---
import Header from '@components/ui/Header.astro';
import HeroSection from '@components/sections/HeroSection.astro';
import ContactForm from '@components/sections/ContactForm';
import Carousel from '@components/sections/Carousel';
import Analytics from '@components/Analytics';
---

<Header />                                     <!-- Static HTML only -->
<HeroSection />                                <!-- Static HTML only -->
<Carousel client:visible />                    <!-- Hydrate on scroll -->
<ContactForm client:visible />                 <!-- Hydrate on scroll -->
<Analytics client:idle />                      <!-- Hydrate after page load -->
```

## 3. Design System Mapping (Atomic Design)

Translate project requirements into a layered component hierarchy.

### Component Classification

| Level     | Directory                  | Purpose                    | Examples                                           |
| --------- | -------------------------- | -------------------------- | -------------------------------------------------- |
| Atoms     | `src/components/ui/`       | Smallest reusable elements | `Button.astro`, `Badge.astro`, `Icon.astro`        |
| Molecules | `src/components/common/`   | Combinations of atoms      | `Card.astro`, `NavLink.astro`, `SocialLinks.astro` |
| Organisms | `src/components/sections/` | Full page sections         | `HeroSection.astro`, `PricingSection.astro`        |
| Templates | `src/layouts/`             | Page-level structure       | `MainLayout.astro`, `BlogLayout.astro`             |
| Pages     | `src/pages/`               | Route entry points         | `index.astro`, `about.astro`                       |

### Choosing `.astro` vs Framework Component

- **Use `.astro`** for static/presentational components. Zero JS sent to client.
- **Use `.jsx/.tsx/.svelte`** only when client-side state, event handling, or lifecycle hooks are required.

## 4. Project Structure Blueprint

```
src/
  components/
    ui/                    # Atoms
      Button.astro
      Badge.astro
      Icon.astro
      Logo.astro
    common/                # Molecules
      Card.astro
      SocialLinks.astro
      NavLink.astro
    sections/              # Organisms
      HeroSection.astro
      AboutSection.astro
      ServicesSection.astro
      TestimonialsSection.astro
      ContactSection.astro
      Footer.astro
    interactive/           # Client-side components (React/Svelte)
      ContactForm.tsx      # client:visible
      Carousel.tsx         # client:visible
  layouts/
    MainLayout.astro       # Base layout with <head>, SEO, global styles
  pages/
    index.astro
  styles/
    global.css             # CSS custom properties, reset, typography
    variables.css          # Design tokens (colors, spacing, fonts)
  data/                    # Static data (JSON/TS)
    navigation.ts
    services.ts
  utils/
    seo.ts
  assets/                  # Images, fonts (processed by Astro)
    images/
    fonts/
public/
  favicon.svg
  robots.txt
```

## 5. Scalability Configuration

### Path Aliases (tsconfig.json)

```json
{
  "extends": "astro/tsconfigs/strict",
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@components/*": ["src/components/*"],
      "@layouts/*": ["src/layouts/*"],
      "@styles/*": ["src/styles/*"],
      "@utils/*": ["src/utils/*"],
      "@data/*": ["src/data/*"],
      "@assets/*": ["src/assets/*"]
    }
  }
}
```

### astro.config.mjs Base

```javascript
import { defineConfig } from "astro/config";

export default defineConfig({
  output: "static",
  site: "https://example.com",
  integrations: [
    // react(),       // Only if interactive components use React
    // sitemap(),     // SEO sitemap generation
  ],
});
```

## 6. SEO Architecture

Every page must include via the layout:

```astro
---
interface Props {
  title: string;
  description: string;
  image?: string;
}
const { title, description, image } = Astro.props;
---
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={Astro.url} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:image" content={image} />
  <meta property="og:type" content="website" />
  <meta name="twitter:card" content="summary_large_image" />
</head>
<body>
  <slot />
</body>
</html>
```

## Resources

- **[island-architecture.md](references/island-architecture.md)**: Deep-dive on hydration patterns, advanced island composition, and performance profiling.
- **[design-tokens.md](references/design-tokens.md)**: CSS custom properties system, color palettes, spacing scales, and typography.
