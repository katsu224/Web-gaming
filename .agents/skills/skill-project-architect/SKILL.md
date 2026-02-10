---
name: skill-project-architect
description: "Actúa como Lead Architect. Antes de generar estructura, analiza el input del usuario. Si el prompt no especifica: 1. El objetivo principal (Venta, Registro, Información), 2. El tono de marca, o 3. La disponibilidad de imágenes reales; genera máximo 5 preguntas clave. Una vez obtenidas las respuestas, entrega el architecture-manifest.json como fuente de verdad para el resto de las skills. Triggers: 'create a new Astro project', 'architect this landing page', 'plan the component structure', 'set up the project blueprint'."
---

# Skill Project Architect (Lead Architect)

**Misión**: Zero-Error Start. No solo crea carpetas — analiza el negocio, identifica incertidumbre, y genera un `architecture-manifest.json` que sirve de fuente de verdad para todas las demás skills.

## Workflow Completo

```
PROMPT DEL USUARIO
       │
       ▼
┌──────────────────────────┐
│  FASE 0: ANÁLISIS        │
│  Clasificar info en      │
│  "Definida" vs "Incierta"│
└──────────┬───────────────┘
           │
    ¿Faltan datos críticos?
           │
     SÍ ◄─┤─► NO
     │          │
     ▼          │
┌────────────┐  │
│ FASE 0.5:  │  │
│ ENTREVISTA │  │
│ (máx 5     │  │
│  preguntas)│  │
└─────┬──────┘  │
      │         │
      ▼         ▼
┌──────────────────────────┐
│  FASE 1: MANIFEST        │
│  architecture-manifest   │
│  .json                   │
└──────────┬───────────────┘
           │
           ▼
┌──────────────────────────┐
│  FASE 2: STACK EXTENDIDO │
│  Integraciones 3rd party │
└──────────┬───────────────┘
           │
           ▼
┌──────────────────────────┐
│  FASES 3-7: BUILD        │
│  Rendering, Islands,     │
│  Atomic Design, Scaffold,│
│  SEO                     │
└──────────┬───────────────┘
           │
           ▼
┌──────────────────────────┐
│  FASE 8: SPECS           │
│  specs-funcionales.md    │
│  (Test Automation SSOT)  │
└──────────────────────────┘
```

---

## Fase 0 — Análisis de Incertidumbre

**OBLIGATORIO** antes de cualquier decisión técnica. Escanear el prompt y clasificar:

### Datos Mínimos Requeridos

| #   | Dato                       | Categoría  | Criticidad    | Si no se da...           |
| --- | -------------------------- | ---------- | ------------- | ------------------------ |
| 1   | **Objetivo principal**     | Negocio    | 🔴 Bloqueante | PREGUNTAR                |
| 2   | **Público objetivo**       | Negocio    | 🔴 Bloqueante | PREGUNTAR                |
| 3   | **Tono de marca**          | Diseño     | 🟡 Importante | PREGUNTAR o inferir      |
| 4   | **Assets disponibles**     | Recursos   | 🟡 Importante | PREGUNTAR                |
| 5   | **Objetivo de conversión** | Negocio    | 🔴 Bloqueante | PREGUNTAR                |
| 6   | **Paleta de colores**      | Diseño     | 🟢 Opcional   | Inferir del tono         |
| 7   | **Integraciones**          | Tech       | 🟢 Opcional   | Derivar del objetivo     |
| 8   | **Estrategia Estructura**  | Estructura | 🟡 Importante | **DECIDIR (SPA vs MPA)** |

### Clasificación del Prompt

```
Para cada dato, clasificar:

✅ DEFINIDO   — El usuario lo mencionó explícitamente
🔶 IMPLÍCITO  — Se puede inferir del contexto (documentar la inferencia)
❌ INCIERTO   — No se proporcionó ni se puede inferir
```

### Ejemplo de Análisis

```
PROMPT: "Crea una landing page para un estudio de gaming"

Análisis:
  ✅ Industria: Gaming
  🔶 Tono: Oscuro, tech, futurista (inferido de "gaming")
  ❌ Objetivo: ¿Venta de juegos? ¿Registro? ¿Showcase de portfolio?
  ❌ Público: ¿Gamers casuales? ¿Hardcore? ¿Inversores?
  ❌ Conversión: ¿CTA principal? ¿Qué acción queremos?
  ❌ Assets: ¿Tiene logo? ¿Imágenes propias? ¿Solo stock?

RESULTADO: 4 datos inciertos → Activar Protocolo de Entrevista
```

### Gate de Decisión

```
Datos inciertos bloqueantes (🔴) > 0  →  ACTIVAR entrevista
Datos inciertos bloqueantes (🔴) = 0  →  Confirmar inferencias y continuar
```

---

## Fase 0.1 — Estrategia de Estructura (SPA vs MPA)

Antes de definir secciones, decidir la arquitectura de navegación.

### Matriz de Decisión

| Criterio          | Single Page App (SPA) / Landing         | Multi-Page App (MPA)                      |
| :---------------- | :-------------------------------------- | :---------------------------------------- |
| **Objetivo**      | Conversión directa, Storytelling lineal | Sitio corporativo, E-commerce, Blog, Docs |
| **Contenido**     | < 5 secciones lógicas                   | > 5 secciones o contenido jerárquico      |
| **SEO**           | Keword focus único                      | Múltiples clusters de keywords            |
| **Escalabilidad** | Baja (se vuelve inmanejable)            | Alta (arquitectura de carpetas)           |

**Regla Heurística:**

- Si pide "Landing Page" → `SPA` (a menos que pida blog explícito).
- Si pide "Sitio Web", "Portal", "Blog", "Tienda" → `MPA`.
- Si tiene >= 3 temas distintos (ej: Servicios, Blog, Carreras) → `MPA`.

---

## Fase 0.5 — Protocolo de Entrevista

Si la Fase 0 detecta datos faltantes, generar un cuestionario **breve** y **potente**:

### Reglas del Cuestionario

1. **Máximo 5 preguntas** — Nunca más
2. **Opciones predefinidas** — Para respuesta rápida (el usuario puede elegir un número)
3. **Solo preguntar lo incierto** — No preguntar lo ya definido o inferible
4. **Agrupar cuando sea posible** — Una pregunta puede cubrir 2 datos relacionados

### Formato de Pregunta

```markdown
**1. ¿Cuál es el objetivo principal de esta landing page?**
a) 💰 Vender un producto/servicio
b) 📝 Capturar registros/leads (email, formulario)
c) 📢 Informar/mostrar portfolio
d) 🎮 Descargar app/juego
e) Otro: \_\_\_

**2. ¿Quién es tu público objetivo?**
a) Consumidores jóvenes (18-30)
b) Profesionales/empresas
c) Gamers
d) Público general
e) Otro: \_\_\_

**3. ¿Qué tono define a tu marca?**
a) 🎨 Moderno y minimalista
b) 🔥 Energético y bold
c) 💎 Elegante y premium
d) 🌿 Natural y calmado
e) 🎮 Tech/gaming/futurista
f) Otro: \_\_\_

**4. ¿Qué activos (imágenes) tienes disponibles?**
a) 📸 Tengo fotos reales del producto/servicio
b) 🎨 Tengo un logo y branding definido
c) 🖼️ Solo necesito imágenes de stock
d) 🌐 No tengo nada, usad URLs públicas (Unsplash/Pexels)
e) Otro: \_\_\_

**5. ¿Necesitas alguna integración específica?**
a) 💳 Pagos (Stripe, PayPal)
b) 📧 Email marketing (Mailchimp, Resend)
c) 📊 Analytics (Google Analytics, Plausible)
d) 🔐 Autenticación (Auth0, Clerk)
e) No necesito integraciones
f) Otro: \_\_\_
```

> [!TIP]
> Consulta [interview-protocol.md](references/interview-protocol.md) para el banco completo de preguntas por categoría y reglas de inferencia.

---

## Fase 1 — Architecture Manifest

Una vez recopilados todos los datos (del prompt + entrevista), generar el `architecture-manifest.json`:

### Template

```json
{
  "$schema": "architecture-manifest",
  "version": "1.0",
  "project": {
    "name": "project-name",
    "description": "Brief description",
    "industry": "gaming | restaurant | saas | ecommerce | portfolio | other"
  },
  "business": {
    "objective": "sale | lead_capture | information | download | registration",
    "target_audience": {
      "demographic": "young_adults | professionals | gamers | general",
      "age_range": "18-30",
      "description": "Detailed audience description"
    },
    "conversion_goal": {
      "primary_cta": "Buy Now | Subscribe | Download | Register",
      "secondary_cta": "Learn More | View Portfolio",
      "kpi": "sales | signups | downloads | page_views"
    }
  },
  "design": {
    "tone": "modern_minimal | energetic_bold | elegant_premium | natural_calm | tech_gaming",
    "color_strategy": "dark | light | mixed",
    "brand_colors": {
      "primary": "#hex or null",
      "secondary": "#hex or null",
      "accent": "#hex or null"
    },
    "typography": {
      "heading_font": "Outfit | Inter | Playfair Display | null",
      "body_font": "Inter | system-ui | null"
    }
  },
  "content": {
    "assets_available": "real_photos | logo_only | stock_only | none",
    "copy_ready": true,
    "structure": {
      "type": "spa | mpa",
      "navigation_style": "anchor_scroll | multi_route | mixed",
      "pages": [
        {
          "path": "/",
          "type": "landing",
          "title": "Home",
          "sections": ["hero", "innovative_features", "social_proof", "cta"]
        },
        {
          "path": "/blog",
          "type": "collection",
          "title": "Blog",
          "sections": ["featured_posts", "category_list"]
        }
      ]
    }
  },
  "tech": {
    "rendering": "static | hybrid | ssr",
    "framework": "astro",
    "styling": "tailwindcss",
    "islands": {
      "framework": "react | preact | svelte | none",
      "components": ["ContactForm", "Carousel"]
    },
    "integrations": {
      "payments": null,
      "email": null,
      "analytics": null,
      "auth": null,
      "cms": null
    }
  },
  "metadata": {
    "created_by": "skill-project-architect",
    "created_at": "ISO-8601",
    "status": "draft | approved"
  }
}
```

### Reglas del Manifest

1. **Fuente de verdad** — Todas las skills downstream leen el manifest
2. **Nunca campos vacíos sin razón** — Usar `null` para "no aplica", nunca string vacío
3. **Inferencias documentadas** — Si un valor fue inferido (no dado), agregar `"_inferred": true`
4. **Guardar en raíz** — `./architecture-manifest.json`

---

## Fase 2 — Stack Extendido & Integraciones

Basado en el campo `business.objective` del manifest, decidir integraciones:

### Matriz de Decisión

| Objetivo         | Integración Necesaria  | Package                  | Config                |
| ---------------- | ---------------------- | ------------------------ | --------------------- |
| **Venta**        | Stripe Checkout        | `@stripe/stripe-js`      | API keys en `.env`    |
| **Lead capture** | Email service          | `resend` o Mailchimp API | API key + audience ID |
| **Download**     | Analytics + CDN        | `@astrojs/analytics`     | GA4 measurement ID    |
| **Information**  | SEO + Sitemap          | `@astrojs/sitemap`       | `site` en config      |
| **Todos**        | Performance monitoring | Lighthouse CI            | Budget en CI          |

### Configuración Resultante

```javascript
// astro.config.mjs — generado según el manifest
import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import sitemap from "@astrojs/sitemap";
// import react from '@astrojs/react';  // Solo si manifest.tech.islands.framework === 'react'

export default defineConfig({
  output: "static", // manifest.tech.rendering
  site: "https://example.com",
  integrations: [
    tailwind(),
    sitemap(),
    // react(),  // Condicional
  ],
});
```

> [!TIP]
> Consulta [stack-integrations.md](references/stack-integrations.md) para el catálogo completo de integraciones con setup detallado.

---

## Fase 3 — Rendering Strategy

Evaluar cada página/ruta:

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

---

## Fase 4 — Island Architecture (Hydration Strategy)

| Directive             | When to Use                                            | JS Impact   |
| --------------------- | ------------------------------------------------------ | ----------- |
| _(none)_              | Pure content (headers, text, images, cards)            | 0 KB        |
| `client:load`         | Must be interactive immediately (nav, hero CTAs)       | High        |
| `client:visible`      | Interactive when scrolled into view (carousels, forms) | Medium      |
| `client:idle`         | Interactive after page load (analytics, chat)          | Low         |
| `client:media`        | Interactive at specific breakpoints (mobile nav)       | Conditional |
| `client:only="react"` | Never SSR'd, purely client-side (3D viewers)           | High        |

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

---

## Fase 5 — Design System Mapping (Atomic Design)

| Level     | Directory                  | Purpose                    | Examples                                    |
| --------- | -------------------------- | -------------------------- | ------------------------------------------- |
| Atoms     | `src/components/ui/`       | Smallest reusable elements | `Button.astro`, `Badge.astro`               |
| Molecules | `src/components/common/`   | Combinations of atoms      | `Card.astro`, `NavLink.astro`               |
| Organisms | `src/components/sections/` | Full page sections         | `HeroSection.astro`, `PricingSection.astro` |
| Templates | `src/layouts/`             | Page-level structure       | `MainLayout.astro`                          |
| Pages     | `src/pages/`               | Route entry points         | `index.astro`                               |

**Use `.astro`** for static/presentational. **Use `.jsx/.tsx`** only when client-side state is required.

---

## Fase 6 — Project Structure Blueprint

```
./
  architecture-manifest.json    # ★ Source of truth
  astro.config.mjs
  tsconfig.json
  .env                          # API keys (never commit)
  src/
    components/
      ui/                       # Atoms
      common/                   # Molecules
      sections/                 # Organisms
      interactive/              # Client-side (React/Svelte)
    layouts/
      MainLayout.astro
    pages/
      index.astro
    styles/
      global.css
      variables.css
    data/                       # Static data (JSON/TS)
    utils/
    assets/
      images/
      fonts/
  public/
    favicon.svg
    robots.txt
```

---

## Fase 7 — SEO Architecture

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

---

## Fase 8 — Specs Funcionales (Test Automation SSOT)

Después del scaffold, generar `specs-funcionales.md` — la **Única Fuente de Verdad** para pruebas.

### Qué Debe Contener

Por cada componente interactivo, documentar:

| Campo                | Descripción                 | Ejemplo                            |
| -------------------- | --------------------------- | ---------------------------------- |
| **Componente**       | Nombre del componente       | `Navbar`                           |
| **Interacción**      | Acción del usuario          | "Click en hamburger menu"          |
| **Selector**         | CSS selector para testing   | `#mobile-menu-btn`                 |
| **Evento**           | Evento JS que se dispara    | `click`                            |
| **Estado Previo**    | Estado antes de la acción   | `menu hidden, aria-expanded=false` |
| **Estado Posterior** | Estado después de la acción | `menu visible, aria-expanded=true` |
| **Validación**       | Cómo verificar que funcionó | `assert #mobile-menu not .hidden`  |

### Template de Specs

```markdown
# Specs Funcionales — [Nombre del Proyecto]

## Componente: Navbar

### INT-001: Toggle Mobile Menu

- **Trigger**: Click en `#mobile-menu-btn`
- **Precondición**: Viewport < 768px, menú cerrado
- **Comportamiento**:
  1. `#mobile-menu` remueve clase `hidden`
  2. `#mobile-menu-btn` → `aria-expanded="true"`
  3. `body` → `overflow: hidden`
- **Selectores**: `#mobile-menu-btn`, `#mobile-menu`
- **Aserción**: `expect(menu).toBeVisible()`

### INT-002: Smooth Scroll a Sección

- **Trigger**: Click en `a[href^="#"]` dentro de nav
- **Precondición**: Página cargada
- **Comportamiento**:
  1. Scroll suave hasta la sección target
  2. URL actualiza con hash
  3. Si mobile menu abierto → cerrarlo
- **Selectores**: `nav a[href^="#"]`, `section[id]`
- **Aserción**: `expect(section).toBeInViewport()`

## Componente: Newsletter Form

### INT-010: Submit Email Válido

- **Trigger**: Submit en `#newsletter-form`
- **Precondición**: Input contiene email válido
- **Comportamiento**:
  1. Botón → estado `loading` (disabled, spinner visible)
  2. POST a `/api/subscribe`
  3. Si éxito → mensaje verde, form reset
  4. Si error → mensaje rojo, botón restaurado
- **Selectores**: `#newsletter-form`, `#nl-feedback`, `button[type="submit"]`
- **Aserción**: `expect(feedback).toHaveText('Successfully subscribed')`

### INT-011: Submit Email Inválido

- **Trigger**: Submit en `#newsletter-form` con email inválido
- **Precondición**: Input vacío o formato incorrecto
- **Comportamiento**:
  1. NO hace fetch
  2. `#nl-feedback` muestra error en rojo
  3. Focus regresa al input
- **Selectores**: `#newsletter-form`, `#nl-feedback`, `input[name="email"]`
- **Aserción**: `expect(feedback).toHaveClass('text-red-400')`
```

### Reglas para Generar Specs

1. **Un ID por spec** — Formato `INT-XXX` (interacción) o `VAL-XXX` (validación)
2. **Selectores reales** — Usar IDs y data-attributes del código, NO clases de Tailwind
3. **Determinístico** — Cada spec tiene exactamente un resultado esperado
4. **Cobertura completa** — Todo `<button>`, todo `<form>`, todo `<a href="#">`, todo toggle
5. **Framework-agnostic** — Las aserciones deben funcionar con Playwright, Cypress o Vitest

### Naming Convention para Selectores

```
Elementos interactivos DEBEN tener:
- IDs únicos: #mobile-menu-btn, #newsletter-form, #scroll-top-btn
- Data-attributes para testing: data-testid="buy-game-1"
- ARIA attributes: aria-expanded, aria-controls, aria-describedby

NUNCA usar para testing:
- Clases de Tailwind (.bg-primary-500, .flex)
- Selectores frágiles (div > span:nth-child(2))
- Texto visible (.contains('Buy Now')) — idioma puede cambiar
```

> [!TIP]
> Consulta [specs-template.md](references/specs-template.md) para el template completo con todas las categorías de interacción y ejemplos por tipo de componente.

---

## Scalability Configuration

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

---

## Resources

- **[interview-protocol.md](references/interview-protocol.md)**: Banco completo de preguntas por categoría, reglas de inferencia, y template detallado del manifest.
- **[stack-integrations.md](references/stack-integrations.md)**: Catálogo de integraciones (pagos, email, analytics, auth, CMS) con config snippets.
- **[specs-template.md](references/specs-template.md)**: Template completo para specs-funcionales.md con categorías de interacción por tipo de componente.
- **[island-architecture.md](references/island-architecture.md)**: Deep-dive on hydration patterns, advanced island composition, and performance profiling.
- **[design-tokens.md](references/design-tokens.md)**: CSS custom properties system, color palettes, spacing scales, and typography.
