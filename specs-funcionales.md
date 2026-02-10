# Specs Funcionales — Primera Pagina (Gaming Landing Page)

## Componente: Navbar

### INT-001: Mobile Menu Toggle

- **Trigger**: Click en `#mobile-menu-btn` (hamburger icon)
- **Precondición**: Viewport < 768px (mobile), menú cerrado (`#mobile-menu` tiene clase `hidden`)
- **Comportamiento**:
  1. `#mobile-menu` pierde la clase `hidden` (se hace visible)
  2. `#mobile-menu-btn` actualiza `aria-expanded` a "true"
  3. Al hacer click de nuevo, se revierte (menu oculto, aria-expanded="false")
- **Selectores**: `#mobile-menu-btn`, `#mobile-menu`
- **Aserción**: `expect(menu).not.toHaveClass('hidden')`

### INT-002: Navbar Navigation

- **Trigger**: Click en cualquier enlace del menú (`nav a` o `#mobile-menu a`)
- **Precondición**: Página cargada
- **Comportamiento**:
  1. Scroll suave a la sección correspondiente (ej: `#popular`)
  2. Si es mobile, el menú se cierra automáticamente
- **Selectores**: `nav a[href^="#"]`, `#mobile-menu a[href^="#"]`
- **Aserción**: `expect(targetSection).toBeInViewport()`

### INT-003: Search Button (Desktop)

- **Trigger**: Click en botón "Search" (desktop only)
- **Precondición**: Viewport > 640px
- **Comportamiento**: No definido aún (placeholder), pero debe ser clickeable sin error
- **Selectores**: `button[aria-label="Search games"]`
- **Aserción**: `expect(button).toBeVisible()`

## Componente: HeroSection

### INT-010: CTA Navigation

- **Trigger**: Click en "Discover" (`a[href="#popular"]`) o "Create" (`a[href="#categories"]`)
- **Precondición**: Hero visible
- **Comportamiento**: Scroll suave a la sección destino
- **Selectores**: `#hero a.btn-primary`, `#hero a.btn-secondary`
- **Aserción**: `expect(page.url()).toContain('#popular')`

### INT-011: Image Loading (Performance)

- **Trigger**: Carga de página
- **Precondición**: N/A
- **Comportamiento**:
  1. Imagen principal (`/hero-gaming.webp`) tiene `loading="eager"`
  2. Imágenes secundarias (featured cards) tienen `loading="lazy"` (por defecto o explícito)
- **Selectores**: `#hero img[loading="eager"]`
- **Aserción**: `expect(heroImage).toBeVisible()`

## Componente: Navbar (Sticky Behavior)

### INT-020: Sticky Background

- **Trigger**: Scroll vertical > 10px
- **Precondición**: Navbar en top (bg transparente/semi)
- **Comportamiento**:
  1. Navbar mantiene posición `fixed`
  2. Fondo tiene `backdrop-blur-xl` y `bg-dark-900/80`
- **Selectores**: `header`
- **Aserción**: `expect(header).toHaveCSS('position', 'fixed')`
