---
name: skill-visual-analyzer
description: Convert a visual reference into a scalable technical design system in Tailwind. Extracts Design Tokens from reference images and design mockups. Validates WCAG AA contrast ratios, generates fluid typography with step-based clamp() naming, outputs a complete tailwind.config.mjs, identifies reusable UI component patterns, and maps assets to optimal formats (SVG/WebP/Avif). Triggers on "analyze this design", "extract colors", "generate design tokens", "what fonts and colors", "create design system from this image".
---

# Skill Visual Analyzer — Design System Generator

**Misión**: Convertir una referencia visual en un sistema de diseño técnico escalable en Tailwind.

No es solo extracción de colores — es generación completa de design system con validación de accesibilidad, tipografía fluida, componentización y mapeo de assets.

## Analysis Workflow

```
┌─────────────────────────────────────────────────────────┐
│  1. ANALIZAR imagen (colores, tipografía, layout)       │
│  2. EXTRAER paleta con naming semántico (10 tonos)      │
│  3. VALIDAR contraste WCAG AA en cada par               │
│  4. GENERAR escala tipográfica fluida (text-step-N)     │
│  5. DEFINIR sistema de espaciado (grid 4px/8px)         │
│  6. DETECTAR componentes repetitivos → src/components/  │
│  7. MAPEAR assets → SVG vs WebP/Avif                    │
│  8. OUTPUT → tailwind.config.mjs + CSS custom props     │
└─────────────────────────────────────────────────────────┘
```

---

## 1. Análisis de Tokens de Color

### Extracción de Roles Semánticos

Desde la referencia visual, identificar cada rol:

| Rol            | Qué Buscar                            | CSS Variable            | Tailwind Key    |
| -------------- | ------------------------------------- | ----------------------- | --------------- |
| Primary        | CTAs principales, links, brand accent | `--color-primary`       | `primary.500`   |
| Primary Dark   | Hover states, active states           | `--color-primary-dark`  | `primary.700`   |
| Primary Light  | Backgrounds, badges, highlights       | `--color-primary-light` | `primary.200`   |
| Secondary      | Acciones secundarias, complementarios | `--color-secondary`     | `secondary.500` |
| Accent         | Highlights especiales, elementos neon | `--color-accent`        | `accent.cyan`   |
| Surface        | Fondo de cards, modals, dropdowns     | `--color-surface`       | `dark.700`      |
| On-Surface     | Texto sobre surfaces                  | `--color-on-surface`    | `slate.100`     |
| Background     | Fondo de página principal             | `--color-bg`            | `dark.900`      |
| Background Alt | Secciones alternadas                  | `--color-bg-alt`        | `dark.800`      |
| Border         | Dividers, bordes de cards             | `--color-border`        | `dark.600`      |
| Error          | Estados de error, validación fallida  | `--color-error`         | `red.500`       |
| Success        | Estados exitosos, confirmaciones      | `--color-success`       | `green.500`     |
| Warning        | Advertencias, estados intermedios     | `--color-warning`       | `amber.500`     |

### Generación de Paleta de 10 Tonos

Desde un solo color brand, generar la escala completa (patrón Tailwind 50-950):

```
Given: Brand Color #6c5ce7

Escala de 10 tonos:
  50:  → Lighten 95%  → #eef2ff  (backgrounds sutiles)
  100: → Lighten 85%  → #dde4ff  (hover backgrounds)
  200: → Lighten 60%  → #c3cdff  (badges, highlights)
  300: → Lighten 40%  → #9eabff  (borders activos)
  400: → Lighten 20%  → #7a82ff  (iconos secundarios)
  500: → Original     → #6c5ce7  (CTAs, links principales)
  600: → Darken 15%   → #5b3fcf  (hover de CTAs)
  700: → Darken 30%   → #4c32a8  (active states)
  800: → Darken 45%   → #3d2a85  (text sobre fondos claros)
  900: → Darken 60%   → #2d1f6b  (headings oscuros)
  950: → Darken 80%   → #0f0a2e  (backgrounds profundos)
```

### Estrategia de Tokens para Dark Mode

Para temas oscuros (como gaming), usar mapeo semántico:

```css
:root {
  /* Surface system — mapea a roles, no a colores directos */
  --color-surface-base: #060613; /* fondo principal */
  --color-surface-raised: #0a0a1f; /* cards, sections */
  --color-surface-overlay: #10102b; /* modals, dropdowns */
  --color-surface-sunken: #050510; /* inputs, wells */

  /* On-surface (texto y elementos sobre surfaces) */
  --color-on-surface: #f8fafc; /* texto principal */
  --color-on-surface-muted: #94a3b8; /* texto secundario */
  --color-on-surface-subtle: #64748b; /* captions, hints */

  /* Interactive */
  --color-interactive: #6c5ce7; /* primary actions */
  --color-interactive-hover: #5b3fcf;
  --color-interactive-glow: #00f0ff; /* neon accents */
}
```

### Validación WCAG AA Obligatoria

Cada combinación texto/fondo **DEBE** cumplir estos ratios:

| Elemento                             | Ratio Mínimo | Estándar |
| ------------------------------------ | ------------ | -------- |
| Texto normal (< 18px)                | 4.5:1        | WCAG AA  |
| Texto grande (>= 18px bold, >= 24px) | 3:1          | WCAG AA  |
| Componentes UI, iconos               | 3:1          | WCAG AA  |

#### Fórmula de Contraste

```
Luminancia Relativa:
  L = 0.2126 * R + 0.7152 * G + 0.0722 * B
  (donde R, G, B linealizados: value <= 0.03928 ? value/12.92 : ((value+0.055)/1.055)^2.4)

Ratio de Contraste:
  ratio = (L_lighter + 0.05) / (L_darker + 0.05)
```

#### Estrategia de Corrección

```
Si el contraste falla:
  1. Oscurecer el foreground hasta ratio >= 4.5
  2. O aclarar/oscurecer el background
  3. Para colores neon (cyan, magenta): usar solo como decorativos,
     nunca como color de texto body
  4. Documentar valor original → valor ajustado
```

---

## 2. Escala Tipográfica Fluida (Step-Based)

### Naming Convention: `text-step-N`

Usar nomenclatura por steps en lugar de tamaños fijos. Esto permite escalar todo el sistema cambiando solo el ratio base.

| Token          | Min      | Preferred       | Max      | Caso de Uso          |
| -------------- | -------- | --------------- | -------- | -------------------- |
| `text-step--2` | 0.69rem  | 0.65rem + 0.2vw | 0.75rem  | Labels mínimos       |
| `text-step--1` | 0.8rem   | 0.75rem + 0.3vw | 0.875rem | Captions, footnotes  |
| `text-step-0`  | 1rem     | 0.9rem + 0.5vw  | 1.125rem | Body text (base)     |
| `text-step-1`  | 1.125rem | 1rem + 0.6vw    | 1.25rem  | Lead paragraphs      |
| `text-step-2`  | 1.25rem  | 1.1rem + 0.75vw | 1.5rem   | Card titles, h4      |
| `text-step-3`  | 1.5rem   | 1.2rem + 1.5vw  | 2rem     | Section subtitle, h3 |
| `text-step-4`  | 1.875rem | 1.4rem + 2.4vw  | 2.5rem   | Section heading, h2  |
| `text-step-5`  | 2.25rem  | 1.6rem + 3.2vw  | 3.5rem   | Hero subtitle, h1    |
| `text-step-6`  | 3rem     | 2rem + 5vw      | 4.5rem   | Hero heading display |

### Line Height & Letter Spacing Óptimos

| Step    | Line Height | Letter Spacing | Justificación                   |
| ------- | ----------- | -------------- | ------------------------------- |
| -2 a -1 | 1.5         | 0.02em         | Texto pequeño necesita respiro  |
| 0 a 1   | 1.6 – 1.7   | normal         | Lectura óptima para body        |
| 2 a 3   | 1.3 – 1.4   | -0.01em        | Títulos compactos pero legibles |
| 4 a 5   | 1.15 – 1.25 | -0.02em        | Headings grandes, tighter       |
| 6       | 1.05 – 1.1  | -0.03em        | Display, muy compacto           |

### Adaptando desde Referencia Visual

```
1. Medir el tamaño aparente del heading vs body text
2. Identificar el ratio de escala:
   - Diferencia sutil → Minor Third (1.200)
   - Contraste claro  → Major Third (1.250) ← default landing pages
   - Contraste fuerte → Perfect Fourth (1.333)
   - Dramático        → Augmented Fourth (1.414)
3. Generar la escala completa desde ese ratio
4. Aplicar clamp() con la fórmula:
   SLOPE = (MAX - MIN) / 9.6  (en vw)
   INTERCEPT = MIN - (SLOPE / 100 * 20)
   Result: clamp(MIN, INTERCEPT + SLOPE, MAX)
```

### Font Pairing

| Rol      | Approach                    | Ejemplos                           |
| -------- | --------------------------- | ---------------------------------- |
| Headings | Display/Serif para carácter | Outfit, Playfair Display, DM Serif |
| Body     | Sans-serif para legibilidad | Inter, Roboto, DM Sans             |
| Mono     | Para código/datos           | JetBrains Mono, Fira Code          |

**Regla**: Máximo 2 familias por proyecto. Cargar solo los pesos necesarios.

```html
<!-- Carga óptima de Google Fonts -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Outfit:wght@500;600;700&display=swap"
  rel="stylesheet"
/>
```

---

## 3. Sistema de Espaciado & Tailwind Config

### Grid Base 4px / 8px

```css
--space-0.5: 0.125rem; /*  2px - hairline */
--space-1: 0.25rem; /*  4px - tight inline */
--space-2: 0.5rem; /*  8px - base unit */
--space-3: 0.75rem; /* 12px - compact padding */
--space-4: 1rem; /* 16px - standard padding */
--space-6: 1.5rem; /* 24px - card padding */
--space-8: 2rem; /* 32px - section gap */
--space-10: 2.5rem; /* 40px - medium gap */
--space-12: 3rem; /* 48px - large gap */
--space-16: 4rem; /* 64px - section padding */
--space-20: 5rem; /* 80px - large section padding */
--space-24: 6rem; /* 96px - hero spacing */
--space-32: 8rem; /* 128px - max section padding */
```

### Medición desde Referencia Visual

```
1. Identificar el gap más pequeño repetido (usualmente 4px u 8px)
2. Ese es tu unidad base
3. Todos los demás espaciados deben ser múltiplos de esta unidad
4. Verificar: padding, margins, gaps siguen el grid
5. Si un espaciado no se alinea al grid → redondear al múltiplo más cercano
```

### Output: tailwind.config.mjs Completo

Cuando se usa Tailwind, generar este config escalable:

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}"],
  theme: {
    extend: {
      /* ── Paleta de Colores (10 tonos por color) ── */
      colors: {
        primary: {
          50: "#eef2ff",
          100: "#dde4ff",
          200: "#c3cdff",
          300: "#9eabff",
          400: "#7a82ff",
          500: "#6c5ce7",
          600: "#5b3fcf",
          700: "#4c32a8",
          800: "#3d2a85",
          900: "#2d1f6b",
          950: "#0f0a2e",
        },
        accent: {
          cyan: "#00f0ff",
          blue: "#4361ee",
          purple: "#7b2ff7",
          pink: "#f72fff",
        },
        dark: {
          950: "#030308",
          900: "#060613",
          800: "#0a0a1f",
          700: "#10102b",
          600: "#1a1a3e",
          500: "#252551",
        },
        success: { light: "#86efac", DEFAULT: "#22c55e", dark: "#15803d" },
        warning: { light: "#fde68a", DEFAULT: "#f59e0b", dark: "#b45309" },
        error: { light: "#fca5a5", DEFAULT: "#ef4444", dark: "#dc2626" },
      },

      /* ── Tipografía Fluida (step-based) ── */
      fontFamily: {
        heading: ["Outfit Variable", "system-ui", "sans-serif"],
        body: ["Inter Variable", "system-ui", "sans-serif"],
      },
      fontSize: {
        "step--2": [
          "clamp(0.69rem, 0.65rem + 0.2vw, 0.75rem)",
          { lineHeight: "1.5", letterSpacing: "0.02em" },
        ],
        "step--1": [
          "clamp(0.8rem, 0.75rem + 0.3vw, 0.875rem)",
          { lineHeight: "1.5", letterSpacing: "0.02em" },
        ],
        "step-0": [
          "clamp(1rem, 0.9rem + 0.5vw, 1.125rem)",
          { lineHeight: "1.65" },
        ],
        "step-1": [
          "clamp(1.125rem, 1rem + 0.6vw, 1.25rem)",
          { lineHeight: "1.5" },
        ],
        "step-2": [
          "clamp(1.25rem, 1.1rem + 0.75vw, 1.5rem)",
          { lineHeight: "1.35", letterSpacing: "-0.01em" },
        ],
        "step-3": [
          "clamp(1.5rem, 1.2rem + 1.5vw, 2rem)",
          { lineHeight: "1.3", letterSpacing: "-0.01em" },
        ],
        "step-4": [
          "clamp(1.875rem, 1.4rem + 2.4vw, 2.5rem)",
          { lineHeight: "1.2", letterSpacing: "-0.02em" },
        ],
        "step-5": [
          "clamp(2.25rem, 1.6rem + 3.2vw, 3.5rem)",
          { lineHeight: "1.15", letterSpacing: "-0.02em" },
        ],
        "step-6": [
          "clamp(3rem, 2rem + 5vw, 4.5rem)",
          { lineHeight: "1.05", letterSpacing: "-0.03em" },
        ],
      },

      /* ── Espaciado (grid 4px/8px) ── */
      spacing: {
        4.5: "1.125rem" /* 18px */,
        13: "3.25rem" /* 52px */,
        15: "3.75rem" /* 60px */,
        18: "4.5rem" /* 72px */,
        22: "5.5rem" /* 88px */,
        26: "6.5rem" /* 104px */,
        30: "7.5rem" /* 120px */,
      },

      /* ── Gradientes ── */
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-gaming":
          "linear-gradient(135deg, #060613 0%, #1a1a3e 50%, #0f0a2e 100%)",
        "gradient-card":
          "linear-gradient(135deg, rgba(108, 92, 231, 0.15) 0%, rgba(0, 240, 255, 0.08) 100%)",
        "gradient-cta":
          "linear-gradient(135deg, #6c5ce7 0%, #4361ee 50%, #00f0ff 100%)",
        "gradient-surface":
          "linear-gradient(180deg, rgba(255,255,255,0.03) 0%, transparent 100%)",
      },

      /* ── Sombras & Glow ── */
      boxShadow: {
        "glow-cyan": "0 0 20px rgba(0, 240, 255, 0.3)",
        "glow-purple": "0 0 20px rgba(108, 92, 231, 0.4)",
        "glow-sm": "0 0 10px rgba(0, 240, 255, 0.2)",
        "glow-lg":
          "0 0 40px rgba(0, 240, 255, 0.4), 0 0 80px rgba(108, 92, 231, 0.2)",
        card: "0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05)",
        "card-hover":
          "0 16px 48px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
      },

      /* ── Animaciones ── */
      animation: {
        float: "float 6s ease-in-out infinite",
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
        "slide-up": "slideUp 0.6s ease-out",
        "fade-in": "fadeIn 0.4s ease-out",
        "scale-in": "scaleIn 0.3s ease-out",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-15px)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 20px rgba(0, 240, 255, 0.3)" },
          "50%": { boxShadow: "0 0 40px rgba(0, 240, 255, 0.6)" },
        },
        slideUp: {
          "0%": { opacity: 0, transform: "translateY(20px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        scaleIn: {
          "0%": { opacity: 0, transform: "scale(0.95)" },
          "100%": { opacity: 1, transform: "scale(1)" },
        },
      },

      /* ── Border Radius ── */
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
    },
  },
  plugins: [],
};
```

---

## 4. Componentización — Detección de Patrones UI

### Workflow de Detección

Desde la referencia visual, escanear estos patrones repetitivos:

```
┌─ SCAN ─────────────────────────────────────────────────────────┐
│                                                                 │
│  □ Botones     → ¿Cuántas variantes? (primary, ghost, outline) │
│  □ Cards       → ¿Grid? ¿Tienen imagen, badge, footer?        │
│  □ Badges      → ¿Tags, etiquetas, estados?                   │
│  □ Inputs      → ¿Search bar, form fields?                    │
│  □ Headings    → ¿Pattern de título + subtítulo + decoración?  │
│  □ Navbars     → ¿Links, logo, CTA, hamburger?                │
│  □ Footers     → ¿Columnas, links, social, copyright?         │
│  □ Separadores → ¿Lines, gradients, glow dividers?            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Estructura de Carpetas

```
src/components/
├── ui/                    ← Componentes base reutilizables
│   ├── Button.astro
│   ├── Card.astro
│   ├── Badge.astro
│   ├── SectionHeading.astro
│   └── GlowDivider.astro
├── sections/              ← Secciones de página completas
│   ├── HeroSection.astro
│   ├── FeaturedGrid.astro
│   └── CTABanner.astro
└── layout/                ← Layout wrappers
    ├── Navbar.astro
    └── Footer.astro
```

### Template de Componente Base (Astro)

```astro
---
// src/components/ui/Button.astro
interface Props {
  variant?: 'primary' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  href?: string;
  class?: string;
}

const { variant = 'primary', size = 'md', href, class: className } = Astro.props;

const baseClasses = 'inline-flex items-center justify-center font-heading font-semibold rounded-xl transition-all duration-300';

const variants = {
  primary: 'bg-gradient-cta text-white shadow-glow-sm hover:shadow-glow-cyan hover:scale-105',
  ghost:   'bg-transparent text-white/80 hover:text-white hover:bg-white/5',
  outline: 'border border-primary-400/30 text-primary-300 hover:border-primary-400 hover:bg-primary-500/10',
};

const sizes = {
  sm: 'px-4 py-2 text-step--1 gap-1.5',
  md: 'px-6 py-3 text-step-0 gap-2',
  lg: 'px-8 py-4 text-step-1 gap-2.5',
};

const classes = [baseClasses, variants[variant], sizes[size], className].join(' ');
const Tag = href ? 'a' : 'button';
---

<Tag href={href} class={classes}>
  <slot />
</Tag>
```

---

## 5. Asset Mapping — SVG vs WebP/Avif

### Matriz de Decisión

| Tipo de Elemento         | Formato Óptimo | Razón                                      |
| ------------------------ | -------------- | ------------------------------------------ |
| Iconos UI                | SVG inline     | Escalable, coloreado via CSS, < 2KB        |
| Logos                    | SVG            | Nitidez en cualquier resolución            |
| Decoraciones geométricas | SVG            | Animables, ligeras                         |
| Fotos / Screenshots      | WebP           | Compresión lossy eficiente, ~80% menos     |
| Hero backgrounds         | WebP + Avif    | Avif para browsers modernos, WebP fallback |
| Thumbnails de games      | WebP           | Tamaño pequeño, carga rápida               |
| Ilustraciones complejas  | WebP/PNG       | Muchos colores, gradientes complejos       |
| Sprites / Pixel art      | PNG/WebP       | Bordes nítidos sin artefactos              |

### Reglas de Optimización

```
Fotos:
  - Formato:   WebP (fallback) + Avif (progresivo)
  - Calidad:   75-80% para WebP, 60-70% para Avif
  - Max width: 1920px para hero, 800px para cards, 400px para thumbs
  - Aspect:    Definir width+height siempre (evitar CLS)

SVGs:
  - Optimizar con SVGO (eliminar metadata, precision 2)
  - Usar currentColor para coloreado dinámico
  - Inline en el HTML si < 2KB, como archivo si > 2KB

Tamaños target:
  Hero image:  < 150KB (WebP) / < 100KB (Avif)
  Card image:  < 50KB
  Thumbnail:   < 20KB
  Icon SVG:    < 2KB
```

### Estructura de Assets

```
src/assets/
├── images/
│   ├── hero/           ← Hero backgrounds (WebP/Avif)
│   ├── games/          ← Game thumbnails y covers
│   ├── avatars/        ← Profile images
│   └── og/             ← Open Graph images (1200x630)
├── icons/
│   ├── ui/             ← Iconos de interfaz (SVG)
│   └── brands/         ← Logos de partners/marcas (SVG)
└── videos/
    └── hero/           ← Background videos (si aplica)
```

### Integración con Astro

```astro
---
// Importar para optimización automática
import { Image, Picture } from 'astro:assets';
import heroImage from '@/assets/images/hero/main.webp';
---

<!-- Imagen optimizada automáticamente -->
<Image
  src={heroImage}
  alt="Hero background"
  width={1920}
  height={1080}
  loading="eager"
  format="avif"
/>

<!-- Art direction con múltiples formatos -->
<Picture
  src={heroImage}
  formats={['avif', 'webp']}
  alt="Game showcase"
  width={800}
  height={450}
  sizes="(max-width: 768px) 100vw, 800px"
/>
```

---

## 6. Output Format — CSS Custom Properties

Generar `src/styles/design-tokens.css`:

```css
:root {
  /* ── Extracted from: [reference image name] ── */

  /* Colors — WCAG AA verified */
  --color-primary: #6c5ce7; /* vs dark-900: 6.2:1 ✓ */
  --color-primary-dark: #4c32a8; /* vs dark-900: 4.8:1 ✓ */
  --color-accent-cyan: #00f0ff; /* vs dark-900: 12.1:1 ✓ */
  --color-text: #f8fafc; /* vs dark-900: 16.0:1 ✓ */
  --color-text-muted: #94a3b8; /* vs dark-900: 5.6:1 ✓ */
  --color-bg: #060613;
  --color-surface: #10102b;

  /* Typography — fluid step scale */
  --text-step-0: clamp(1rem, 0.9rem + 0.5vw, 1.125rem);
  --text-step-1: clamp(1.125rem, 1rem + 0.6vw, 1.25rem);
  /* ... full scale ... */

  /* Spacing — 8px grid */
  --space-2: 0.5rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  /* ... full scale ... */
}
```

---

## Resources

- **[wcag-contrast.md](references/wcag-contrast.md)**: Tablas de contraste WCAG AA/AAA, validación dark mode, pares neon sobre fondos oscuros, mapeo semántico light ↔ dark.
- **[typography-scales.md](references/typography-scales.md)**: Escalas por intervalos musicales, fórmulas `clamp()`, step-based naming, line-height/letter-spacing óptimos, font pairing.
- **[component-patterns.md](references/component-patterns.md)**: Checklist de detección de patrones UI, templates de componentes Astro con variantes, estructura de carpetas recomendada.
- **[asset-mapping.md](references/asset-mapping.md)**: Matriz de decisión SVG vs WebP/Avif, reglas de optimización, integración con Astro `<Image>` y `<Picture>`, naming conventions.
