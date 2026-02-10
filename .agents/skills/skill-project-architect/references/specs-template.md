# Specs Funcionales — Template Completo

## Estructura del Documento

```markdown
# Specs Funcionales — [Nombre del Proyecto]

> Última actualización: [fecha]
> Generado por: skill-project-architect
> Estado: draft | approved

## Resumen de Cobertura

| Categoría       | Total Specs | Automatizables |
| --------------- | ----------- | -------------- |
| Navegación      | X           | X              |
| Formularios     | X           | X              |
| Botones/CTAs    | X           | X              |
| Modals/Overlays | X           | X              |
| Scroll/Viewport | X           | X              |
| Keyboard/A11y   | X           | X              |
```

---

## Categorías de Interacción

### 1. Navegación (NAV-XXX)

```markdown
### NAV-001: Smooth Scroll desde Navbar

- **Trigger**: Click en `a[href^="#"]` dentro de `nav`
- **Precondición**: Página cargada
- **Comportamiento**:
  1. `preventDefault()` en el click
  2. `scrollIntoView({ behavior: 'smooth' })` en el target
  3. `history.pushState()` actualiza la URL
  4. Si mobile menu abierto → cerrarlo
- **Selectores**: `nav a[href^="#"]`, `section[id]`
- **Aserción**: `expect(targetSection).toBeInViewport()`

### NAV-002: Active Link (Scroll Spy)

- **Trigger**: Scroll del usuario pasa una sección
- **Precondición**: IntersectionObserver activo
- **Comportamiento**:
  1. Link correspondiente recibe clase `text-white`
  2. Otros links cambian a `text-gray-400`
- **Selectores**: `nav a[href^="#"]`, `section[id]`
- **Aserción**: `expect(activeLink).toHaveClass('text-white')`

### NAV-003: Hide Navbar on Scroll Down

- **Trigger**: Scroll down > 100px
- **Precondición**: `window.scrollY > 100`
- **Comportamiento**:
  1. `header` recibe `transform: translateY(-100%)`
- **Selectores**: `header`
- **Aserción**: `expect(header).not.toBeVisible()`

### NAV-004: Show Navbar on Scroll Up

- **Trigger**: Scroll up (cualquier cantidad)
- **Precondición**: Navbar oculta
- **Comportamiento**:
  1. `header` recibe `transform: translateY(0)`
- **Selectores**: `header`
- **Aserción**: `expect(header).toBeVisible()`
```

---

### 2. Mobile Menu (MOB-XXX)

```markdown
### MOB-001: Open Mobile Menu

- **Trigger**: Click en `#mobile-menu-btn`
- **Precondición**: Viewport < 768px, menú cerrado
- **Comportamiento**:
  1. `#mobile-menu` → remueve `hidden` / `pointer-events-none`
  2. `#mobile-menu-btn` → `aria-expanded="true"`
  3. `body` → `overflow: hidden`
  4. Hamburger icon anima a X
- **Selectores**: `#mobile-menu-btn`, `#mobile-menu`
- **Aserción**: `expect(menu).toBeVisible(); expect(btn).toHaveAttribute('aria-expanded', 'true')`

### MOB-002: Close Mobile Menu on Link Click

- **Trigger**: Click en cualquier `a` dentro de `#mobile-menu`
- **Precondición**: Mobile menu abierto
- **Comportamiento**:
  1. Menu se cierra
  2. Smooth scroll al target
  3. `body` → `overflow: auto`
- **Selectores**: `#mobile-menu a`, `#mobile-menu`
- **Aserción**: `expect(menu).not.toBeVisible()`

### MOB-003: Close Mobile Menu on Escape

- **Trigger**: Keydown `Escape`
- **Precondición**: Mobile menu abierto
- **Comportamiento**:
  1. Menu se cierra
  2. Focus regresa a `#mobile-menu-btn`
- **Selectores**: `#mobile-menu-btn`, `#mobile-menu`
- **Aserción**: `expect(btn).toBeFocused()`

### MOB-004: Close Mobile Menu on Click Outside

- **Trigger**: Click fuera de `header`
- **Precondición**: Mobile menu abierto
- **Comportamiento**:
  1. Menu se cierra
- **Selectores**: `header`, `#mobile-menu`
- **Aserción**: `expect(menu).not.toBeVisible()`
```

---

### 3. Formularios (FORM-XXX)

```markdown
### FORM-001: Newsletter Submit — Email Válido

- **Trigger**: Submit en `#newsletter-form`
- **Precondición**: `input[name="email"]` contiene email válido
- **Comportamiento**:
  1. Botón submit → estado loading (disabled, spinner)
  2. Fetch POST a endpoint
  3. Éxito → `#nl-feedback` muestra mensaje verde
  4. Form se resetea
  5. Botón regresa a estado idle
- **Selectores**: `#newsletter-form`, `input[name="email"]`, `#nl-feedback`, `button[type="submit"]`
- **Aserción**: `expect(feedback).toContainText('subscribed'); expect(feedback).toHaveClass(/green/)`

### FORM-002: Newsletter Submit — Email Inválido

- **Trigger**: Submit en `#newsletter-form`
- **Precondición**: Input vacío o formato inválido
- **Comportamiento**:
  1. NO se hace fetch
  2. `#nl-feedback` muestra error en rojo
  3. Focus en el input
- **Selectores**: `#newsletter-form`, `#nl-feedback`, `input[name="email"]`
- **Aserción**: `expect(feedback).toHaveClass(/red/); expect(input).toBeFocused()`

### FORM-003: Contact Form — Validación por Campo

- **Trigger**: Blur en cualquier campo del `#contact-form`
- **Precondición**: Campo inválido (vacío o formato incorrecto)
- **Comportamiento**:
  1. `#[name]-error` muestra mensaje específico
  2. Input recibe clase `invalid` (borde rojo)
- **Selectores**: `#contact-form input`, `#contact-form textarea`, `p.field-error`
- **Aserción**: `expect(errorEl).toBeVisible(); expect(input).toHaveClass('invalid')`

### FORM-004: Contact Form — Clear Error on Input

- **Trigger**: Input/keyup en campo previamente inválido
- **Precondición**: Campo mostrando error
- **Comportamiento**:
  1. Error se oculta
  2. Input remueve clase `invalid`
- **Selectores**: mismos que FORM-003
- **Aserción**: `expect(errorEl).not.toBeVisible()`
```

---

### 4. Botones / CTAs (BTN-XXX)

```markdown
### BTN-001: Buy Now — Loading State

- **Trigger**: Click en `[data-action="buy"]`
- **Precondición**: Botón en estado idle
- **Comportamiento**:
  1. `[data-state="idle"]` → hidden
  2. `[data-state="loading"]` → visible
  3. Button → `disabled`
  4. `aria-busy="true"`
- **Selectores**: `[data-action="buy"][data-id="X"]`
- **Aserción**: `expect(btn).toBeDisabled(); expect(spinner).toBeVisible()`

### BTN-002: Buy Now — Success State

- **Trigger**: Respuesta exitosa del API
- **Precondición**: Botón en estado loading
- **Comportamiento**:
  1. `[data-state="success"]` → visible ("✓ Added!")
  2. `aria-live` region anuncia "Item added"
  3. Después de 2.5s → regresa a idle
- **Selectores**: `[data-action="buy"]`, `#live-region`
- **Aserción**: `expect(successSpan).toBeVisible()`

### BTN-003: Wishlist Toggle

- **Trigger**: Click en `[data-action="wishlist"]`
- **Precondición**: Botón en estado inactivo
- **Comportamiento**:
  1. Toggle clase `text-red-400`
  2. Texto cambia ♡ ↔ ♥
  3. Toast "Updated wishlist" aparece
- **Selectores**: `[data-action="wishlist"]`
- **Aserción**: `expect(btn).toHaveClass('text-red-400')`

### BTN-004: Share / Copy Link

- **Trigger**: Click en `[data-action="share"]`
- **Comportamiento**:
  1. Si `navigator.share` disponible → native share
  2. Si no → `clipboard.writeText(url)`
  3. Toast "Link copied!" aparece
- **Selectores**: `[data-action="share"]`
- **Aserción**: `expect(toast).toContainText('copied')`
```

---

### 5. Scroll / Viewport (SCROLL-XXX)

```markdown
### SCROLL-001: Scroll-to-Top Button Appears

- **Trigger**: Scroll > 500px
- **Precondición**: Botón invisible
- **Comportamiento**:
  1. `#scroll-top-btn` → `opacity-100`, `pointer-events-auto`
- **Selectores**: `#scroll-top-btn`
- **Aserción**: `expect(btn).toBeVisible()`

### SCROLL-002: Scroll-to-Top Click

- **Trigger**: Click en `#scroll-top-btn`
- **Comportamiento**:
  1. `window.scrollTo({ top: 0, behavior: 'smooth' })`
  2. Botón desaparece al llegar arriba
- **Selectores**: `#scroll-top-btn`
- **Aserción**: `expect(window.scrollY).toBe(0)`

### SCROLL-003: Animate on Scroll (data-animate)

- **Trigger**: Elemento con `[data-animate]` entra al viewport
- **Precondición**: Elemento con `opacity-0`
- **Comportamiento**:
  1. Remueve `opacity-0`, `translate-y-6`
  2. Agrega `opacity-100`, `translate-y-0`
  3. `unobserve()` — solo anima una vez
- **Selectores**: `[data-animate]`
- **Aserción**: `expect(el).toHaveClass('opacity-100')`
```

---

### 6. Accessibility / Keyboard (A11Y-XXX)

```markdown
### A11Y-001: Skip-to-Content Link

- **Trigger**: Tab en la primera carga de página
- **Comportamiento**:
  1. Link "Skip to main content" se vuelve visible
  2. Click/Enter → focus en `#main-content`
- **Selectores**: `a[href="#main-content"]`, `#main-content`
- **Aserción**: `expect(main).toBeFocused()`

### A11Y-002: Focus Trap in Modal

- **Trigger**: Tab dentro de modal abierto
- **Precondición**: Modal visible
- **Comportamiento**:
  1. Tab en último elemento focusable → focus va al primero
  2. Shift+Tab en primer elemento → focus va al último
- **Selectores**: `.modal [tabindex], .modal button, .modal input`
- **Aserción**: `expect(firstFocusable).toBeFocused()` (after tab from last)

### A11Y-003: Aria-Live Announcements

- **Trigger**: Acción exitosa o error
- **Comportamiento**:
  1. `#live-region` o `#live-region-urgent` actualiza `textContent`
  2. Screen reader anuncia el cambio
- **Selectores**: `#live-region`, `#live-region-urgent`
- **Aserción**: `expect(region).toHaveTextContent('message')`
```

---

## Convención de IDs para Specs

| Prefijo   | Categoría         | Rango   |
| --------- | ----------------- | ------- |
| `NAV-`    | Navegación        | 001-099 |
| `MOB-`    | Mobile menu       | 001-099 |
| `FORM-`   | Formularios       | 001-099 |
| `BTN-`    | Botones / CTAs    | 001-099 |
| `SCROLL-` | Scroll / Viewport | 001-099 |
| `A11Y-`   | Accessibility     | 001-099 |
| `TOAST-`  | Notifications     | 001-099 |
| `MODAL-`  | Modals / Dialogs  | 001-099 |
