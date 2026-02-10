# Component Patterns — Detección y Templates

## Checklist de Detección de Patrones

Al analizar una referencia visual, escanear sistemáticamente:

### Paso 1 — Inventario Visual

```
Para cada sección de la página:
  1. ¿Hay elementos que se repiten? → Candidato a componente
  2. ¿Tienen variantes (tamaño, color, estado)? → Props del componente
  3. ¿Contienen sub-elementos reutilizables? → Componente anidado
  4. ¿Aparecen en más de una sección? → Componente compartido (ui/)
```

### Paso 2 — Clasificación

| Patrón Visual                   | Componente       | Ubicación                  |
| ------------------------------- | ---------------- | -------------------------- |
| Rectángulo con click/tap        | `Button`         | `src/components/ui/`       |
| Contenedor con imagen + texto   | `Card`           | `src/components/ui/`       |
| Etiqueta pequeña con texto      | `Badge`          | `src/components/ui/`       |
| Campo de entrada de texto       | `Input`          | `src/components/ui/`       |
| Título + subtítulo + decoración | `SectionHeading` | `src/components/ui/`       |
| Línea decorativa / separador    | `GlowDivider`    | `src/components/ui/`       |
| Banner grande con CTA           | `HeroSection`    | `src/components/sections/` |
| Grid de elementos               | `FeaturedGrid`   | `src/components/sections/` |
| Barra de navegación             | `Navbar`         | `src/components/layout/`   |
| Pie de página con columnas      | `Footer`         | `src/components/layout/`   |

### Paso 3 — Definir Variantes

Para cada componente, identificar:

```
Button:
  variant  → primary | ghost | outline | danger
  size     → sm | md | lg
  state    → default | hover | active | disabled

Card:
  variant  → default | featured | compact
  hasImage → boolean
  hasBadge → boolean

Badge:
  variant  → default | success | warning | error | info
  size     → sm | md
```

---

## Templates de Componentes Astro

### Button.astro

```astro
---
interface Props {
  variant?: 'primary' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  href?: string;
  class?: string;
  disabled?: boolean;
}

const {
  variant = 'primary',
  size = 'md',
  href,
  class: className,
  disabled = false,
} = Astro.props;

const base = 'inline-flex items-center justify-center font-heading font-semibold rounded-xl transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400';

const variants: Record<string, string> = {
  primary: 'bg-gradient-cta text-white shadow-glow-sm hover:shadow-glow-cyan hover:scale-105 active:scale-100',
  ghost:   'bg-transparent text-white/80 hover:text-white hover:bg-white/5',
  outline: 'border border-primary-400/30 text-primary-300 hover:border-primary-400 hover:bg-primary-500/10',
};

const sizes: Record<string, string> = {
  sm: 'px-4 py-2 text-step--1 gap-1.5',
  md: 'px-6 py-3 text-step-0 gap-2',
  lg: 'px-8 py-4 text-step-1 gap-2.5',
};

const classes = [base, variants[variant], sizes[size], disabled && 'opacity-50 pointer-events-none', className].filter(Boolean).join(' ');
const Tag = href ? 'a' : 'button';
---

<Tag href={href} class={classes} disabled={!href && disabled}>
  <slot />
</Tag>
```

### Card.astro

```astro
---
interface Props {
  variant?: 'default' | 'featured' | 'compact';
  class?: string;
}

const { variant = 'default', class: className } = Astro.props;

const base = 'rounded-2xl border border-white/5 transition-all duration-300 overflow-hidden';

const variants: Record<string, string> = {
  default:  'bg-gradient-card backdrop-blur-sm shadow-card hover:shadow-card-hover hover:-translate-y-1 p-6',
  featured: 'bg-gradient-card backdrop-blur-sm shadow-card hover:shadow-glow-purple hover:-translate-y-2 p-8 ring-1 ring-primary-500/20',
  compact:  'bg-dark-700/50 backdrop-blur-sm p-4 hover:bg-dark-700/70',
};

const classes = [base, variants[variant], className].filter(Boolean).join(' ');
---

<article class={classes}>
  <slot />
</article>
```

### Badge.astro

```astro
---
interface Props {
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  size?: 'sm' | 'md';
  class?: string;
}

const { variant = 'default', size = 'sm', class: className } = Astro.props;

const base = 'inline-flex items-center font-heading font-medium rounded-full';

const variants: Record<string, string> = {
  default: 'bg-primary-500/15 text-primary-300 border border-primary-500/20',
  success: 'bg-green-500/15 text-green-300 border border-green-500/20',
  warning: 'bg-amber-500/15 text-amber-300 border border-amber-500/20',
  error:   'bg-red-500/15 text-red-300 border border-red-500/20',
  info:    'bg-cyan-500/15 text-accent-cyan border border-cyan-500/20',
};

const sizes: Record<string, string> = {
  sm: 'px-2.5 py-0.5 text-step--2',
  md: 'px-3 py-1 text-step--1',
};

const classes = [base, variants[variant], sizes[size], className].filter(Boolean).join(' ');
---

<span class={classes}>
  <slot />
</span>
```

### SectionHeading.astro

```astro
---
interface Props {
  title: string;
  subtitle?: string;
  badge?: string;
  align?: 'left' | 'center';
  class?: string;
}

const { title, subtitle, badge, align = 'center', class: className } = Astro.props;

const alignClasses = align === 'center' ? 'text-center mx-auto' : 'text-left';
---

<div class:list={['max-w-2xl mb-12 space-y-4', alignClasses, className]}>
  {badge && (
    <span class="inline-flex items-center px-3 py-1 text-step--2 font-heading font-medium rounded-full bg-primary-500/15 text-primary-300 border border-primary-500/20">
      {badge}
    </span>
  )}
  <h2 class="text-step-4 md:text-step-5 font-heading font-bold text-white">
    {title}
  </h2>
  {subtitle && (
    <p class="text-step-1 text-white/60 leading-relaxed">
      {subtitle}
    </p>
  )}
</div>
```

### GlowDivider.astro

```astro
---
interface Props {
  color?: 'cyan' | 'purple' | 'gradient';
  class?: string;
}

const { color = 'cyan', class: className } = Astro.props;

const colors: Record<string, string> = {
  cyan:     'from-transparent via-accent-cyan/40 to-transparent shadow-[0_0_8px_rgba(0,240,255,0.2)]',
  purple:   'from-transparent via-primary-500/40 to-transparent shadow-[0_0_8px_rgba(108,92,231,0.2)]',
  gradient: 'from-primary-500/30 via-accent-cyan/40 to-primary-500/30',
};
---

<div class:list={['h-px w-full bg-gradient-to-r', colors[color], className]} role="separator" />
```

---

## Sistema de Variantes — Convenciones

### Naming

```
Prop names:
  variant  → apariencia visual (primary, ghost, outline)
  size     → tamaño (sm, md, lg)
  color    → color override si el componente lo soporta
  class    → siempre aceptar class para override

Export:
  Nombre del archivo = nombre del componente en PascalCase
  Un componente por archivo
```

### Composición

```astro
<!-- Ejemplo de uso compuesto -->
<Card variant="featured">
  <Badge variant="info">New</Badge>
  <h3 class="text-step-2 font-heading font-bold text-white mt-3">
    Game Title
  </h3>
  <p class="text-step-0 text-white/60 mt-2">
    Description text here
  </p>
  <Button variant="primary" size="sm" class="mt-4">
    Play Now
  </Button>
</Card>
```
