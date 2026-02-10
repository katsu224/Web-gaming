# Asset Mapping — SVG vs WebP vs Avif

## Matriz de Decisión

Usar esta tabla para decidir el formato óptimo de cada asset visual:

| Tipo de Elemento         | Formato Óptimo  | Razón                                     | Tamaño Target |
| ------------------------ | --------------- | ----------------------------------------- | ------------- |
| Iconos UI (< 2KB)        | **SVG inline**  | Escalable, coloreado via CSS              | < 2KB         |
| Iconos UI (> 2KB)        | **SVG archivo** | Cacheable, no infla el HTML               | < 5KB         |
| Logos                    | **SVG**         | Nitidez en cualquier resolución           | < 10KB        |
| Decoraciones geométricas | **SVG**         | Animables con CSS/JS, ligeras             | < 5KB         |
| Fotos / Screenshots      | **WebP**        | Compresión lossy eficiente                | < 150KB       |
| Hero backgrounds         | **Avif + WebP** | Avif primario, WebP fallback              | < 150KB       |
| Thumbnails               | **WebP**        | Tamaño pequeño, carga rápida              | < 30KB        |
| Ilustraciones complejas  | **WebP o PNG**  | Muchos colores, gradientes                | < 100KB       |
| Sprites / Pixel art      | **PNG o WebP**  | Bordes nítidos sin artefactos             | < 20KB        |
| Open Graph images        | **JPG o PNG**   | Compatibilidad universal con social media | < 100KB       |
| Favicon                  | **SVG + ICO**   | SVG para moderno, ICO para legacy         | < 5KB         |

## Criterios de Decisión Rápida

```
¿Es un elemento simple, geométrico, monocromático?
  → SVG

¿Tiene gradientes complejos o muchos colores naturales?
  → WebP (o Avif para hero)

¿Necesita transparencia con bordes nítidos?
  → PNG (o WebP con quality 90+)

¿Es una foto o screenshot?
  → WebP quality 75-80%

¿Es un background grande que domina el LCP?
  → Avif quality 60-70% + loading="eager"

¿Se usará en redes sociales (og:image)?
  → JPG/PNG 1200x630px (no WebP/Avif, no todos los crawlers los soportan)
```

---

## Reglas de Optimización

### Fotos y Raster

```
Configuración de calidad:
  WebP:  quality 75-80% para fotos, 85-90% para UI con texto
  Avif:  quality 60-70% (mejor compresión que WebP)
  PNG:   solo si se necesita transparencia perfecta
  JPG:   solo para og:image y compatibilidad legacy

Resoluciones máximas:
  Hero full-width:  1920px (desktop), 1080px (tablet), 640px (mobile)
  Card image:       800px (desktop), 400px (mobile)
  Thumbnail:        400px max
  Avatar:           200px max
  og:image:         1200x630px (fijo, sin responsive)

Siempre definir width + height:
  ✅ <img width="800" height="450" ... />
  ❌ <img ... />  ← causa CLS (Cumulative Layout Shift)
```

### SVGs

```
Optimización (SVGO o equivalente):
  1. Eliminar metadata del editor (Illustrator, Figma)
  2. Reducir precisión de paths a 2 decimales
  3. Eliminar elementos ocultos y capas vacías
  4. Minificar (quitar whitespace, comentarios)
  5. Usar currentColor para coloreado dinámico via CSS

Patrón inline vs archivo:
  < 2KB  → Inline en el HTML (evita request HTTP)
  > 2KB  → Importar como archivo (mejor caching)

Coloreado dinámico:
  <!-- El SVG hereda el color del padre -->
  <svg fill="currentColor" ...>
    <path d="..." />
  </svg>

  <!-- Uso: el color cambia con la clase del padre -->
  <span class="text-accent-cyan">
    <IconGamepad />
  </span>
```

---

## Estructura de Carpetas

```
src/assets/
├── images/
│   ├── hero/               ← Backgrounds de hero (WebP/Avif)
│   │   ├── main.webp
│   │   └── main.avif
│   ├── games/              ← Thumbnails y covers de juegos
│   │   ├── game-1.webp
│   │   └── game-2.webp
│   ├── avatars/            ← Fotos de perfil de jugadores
│   │   ├── player-1.webp
│   │   └── player-2.webp
│   ├── partners/           ← Logos de partners (si son raster)
│   └── og/                 ← Open Graph images
│       └── default-og.jpg  ← 1200x630, JPG para compatibilidad
│
├── icons/
│   ├── ui/                 ← Iconos de interfaz (SVG)
│   │   ├── arrow-right.svg
│   │   ├── search.svg
│   │   ├── menu.svg
│   │   └── close.svg
│   └── brands/             ← Logos de marcas/partners (SVG)
│       ├── steam.svg
│       └── discord.svg
│
└── videos/                 ← Video backgrounds (si aplica)
    └── hero-loop.mp4
```

### Naming Conventions

```
Archivos:
  kebab-case siempre        → game-cover.webp ✅
  Sin mayúsculas             → GameCover.webp ❌
  Sin espacios               → game cover.webp ❌
  Descriptivo                → img-1.webp ❌, cyber-game-cover.webp ✅

Sufijos de tamaño (si se generan variantes):
  hero-bg.webp               ← original
  hero-bg-sm.webp             ← mobile (640px)
  hero-bg-md.webp             ← tablet (1080px)
  hero-bg-lg.webp             ← desktop (1920px)
```

---

## Integración con Astro

### Importar y Optimizar

```astro
---
// Astro optimiza automáticamente las imágenes importadas
import { Image, Picture } from 'astro:assets';
import heroImage from '@/assets/images/hero/main.webp';
import gameThumb from '@/assets/images/games/game-1.webp';
---

<!-- Imagen simple optimizada -->
<Image
  src={heroImage}
  alt="Fondo hero gaming"
  width={1920}
  height={1080}
  loading="eager"
  format="avif"
  quality={70}
/>

<!-- Con múltiples formatos (art direction) -->
<Picture
  src={heroImage}
  formats={['avif', 'webp']}
  alt="Game showcase"
  width={800}
  height={450}
  sizes="(max-width: 768px) 100vw, 800px"
  loading="lazy"
/>

<!-- Thumbnail en un grid -->
<Image
  src={gameThumb}
  alt="Cyber Warriors game cover"
  width={400}
  height={225}
  loading="lazy"
  class="rounded-xl object-cover w-full aspect-video"
/>
```

### SVG como Componente Astro

```astro
---
// src/components/icons/IconGamepad.astro
interface Props {
  size?: number;
  class?: string;
}

const { size = 24, class: className } = Astro.props;
---

<svg
  xmlns="http://www.w3.org/2000/svg"
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  class={className}
>
  <!-- paths del ícono -->
  <path d="..." />
</svg>
```

### Loading Strategy

```
LCP elements (hero image, above-the-fold):
  loading="eager"     ← carga inmediata
  fetchpriority="high"

Below-the-fold (cards, grid, footer):
  loading="lazy"      ← carga cuando se acerca al viewport

Decorativos (backgrounds, patterns):
  loading="lazy"
  decoding="async"    ← no bloquea el render
```
