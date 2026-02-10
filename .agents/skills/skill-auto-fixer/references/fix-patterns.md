# Fix Patterns — Catálogo de Bugs Comunes

## 1. Missing Attributes

### Button sin type

```
Síntoma: Form submit inesperado o comportamiento errático al click en botón
Causa: Default de <button> es type="submit"
Fix: Agregar type="button" (si no es submit) o type="submit" (si lo es)
Confianza: 🟢 Alta
```

```diff
-<button class="btn-primary">Buy Now</button>
+<button type="button" class="btn-primary">Buy Now</button>
```

### Image sin alt

```
Síntoma: Violación a11y, screen readers no pueden describir la imagen
Causa: <img> sin atributo alt
Fix: Agregar alt descriptivo. Si es decorativa: alt=""
Confianza: 🟢 Alta
```

```diff
-<img src="/hero.webp" />
+<img src="/hero.webp" alt="Gaming characters in action" />
```

### Link sin href válido

```
Síntoma: Link no hace nada, click es no-op
Causa: href="#" sin destino real
Fix: Agregar destino válido o convertir a <button>
Confianza: 🟡 Media (requiere decidir destino)
```

```diff
-<a href="#">Join Community</a>
+<a href="#community">Join Community</a>
```

### Interactive element sin aria-label

```
Síntoma: Icon buttons o links sin texto accesible
Fix: Agregar aria-label descriptivo
```

```diff
-<button class="close-btn">✕</button>
+<button type="button" class="close-btn" aria-label="Close menu">✕</button>
```

---

## 2. Logic Errors

### Event listener faltante

```
Síntoma: Elemento interactivo no responde a click/input
Causa: No se registró el event listener en el <script>
Fix: Agregar listener en el bloque <script> del componente
Confianza: 🟢 Alta
```

```diff
 const menuBtn = document.querySelector('#mobile-menu-btn');
 const menu = document.querySelector('#mobile-menu');

 menuBtn?.addEventListener('click', () => {
   menu?.classList.toggle('hidden');
+  const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
+  menuBtn.setAttribute('aria-expanded', String(!expanded));
 });
```

### Menu no se cierra al navegar

```
Síntoma: Mobile menu queda abierto después de click en nav link
Causa: No hay listener de cierre en los links del menú
Fix: Agregar cierre de menú en cada link click
```

```diff
 const menuLinks = document.querySelectorAll('#mobile-menu a');
+menuLinks.forEach(link => {
+  link.addEventListener('click', () => {
+    menu?.classList.add('hidden');
+    menuBtn?.setAttribute('aria-expanded', 'false');
+    document.body.style.overflow = '';
+  });
+});
```

### Scroll handler sin cleanup

```
Síntoma: Memory leak, handlers duplicados en navegación SPA
Causa: addEventListener sin removeEventListener
Fix: Usar AbortController para cleanup
```

```diff
+const controller = new AbortController();
+
-window.addEventListener('scroll', handleScroll);
+window.addEventListener('scroll', handleScroll, { signal: controller.signal });
+
+// Cleanup when needed:
+// controller.abort();
```

---

## 3. Console Errors

### console.log residual

```
Síntoma: Mensajes de debug en consola de producción
Fix: Eliminar la línea
Confianza: 🟢 Alta
```

```diff
-console.log('menu toggled');  // DEBUG
```

### TypeError: Cannot read property of null

```
Síntoma: JS crash porque querySelector devuelve null
Causa: Elemento no existe en el DOM (timing o selector incorrecto)
Fix: Agregar optional chaining (?.) o null check
```

```diff
-const el = document.querySelector('#my-element');
-el.addEventListener('click', handler);
+const el = document.querySelector('#my-element');
+el?.addEventListener('click', handler);
```

### Uncaught TypeError en fetch

```
Síntoma: Fetch sin manejo de errores causa crash
Fix: Agregar try/catch
```

```diff
-const response = await fetch('/api/endpoint');
-const data = await response.json();
+try {
+  const response = await fetch('/api/endpoint');
+  if (!response.ok) throw new Error(`HTTP ${response.status}`);
+  const data = await response.json();
+} catch (error) {
+  console.error('API Error:', error);
+  // Show user-friendly error
+}
```

---

## 4. Network Errors

### 404 en recurso

```
Síntoma: Imagen, font, o script devuelve 404
Causa: Path incorrecto o archivo faltante
Fix: Corregir la ruta o agregar el archivo
Confianza: 🟡 Media (verificar si path existe)
```

```diff
-<img src="/images/hero.jpg" />
+<img src="/images/hero.webp" />
```

### CORS error en API call

```
Síntoma: Fetch falla con CORS error
Causa: Endpoint no permite el origin
Fix: Usar API route como proxy (Astro SSR)
```

```typescript
// src/pages/api/proxy.ts
export const prerender = false;

export async function POST({ request }) {
  const body = await request.json();
  const res = await fetch("https://external-api.com/endpoint", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return new Response(await res.text(), { status: res.status });
}
```

---

## 5. Accessibility Errors

### Missing skip-to-content

```
Síntoma: Keyboard users no pueden saltar navegación
Fix: Agregar skip link como primer elemento del body
```

```diff
 <body>
+  <a href="#main-content" class="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-white focus:px-4 focus:py-2 focus:rounded">
+    Skip to main content
+  </a>
   <header>
```

### Missing aria-expanded

```
Síntoma: Screen readers no saben si menú está abierto o cerrado
Fix: Agregar aria-expanded al toggle button
```

```diff
-<button id="mobile-menu-btn">
+<button id="mobile-menu-btn" aria-expanded="false" aria-controls="mobile-menu">
   <span class="hamburger-icon"></span>
 </button>
```

### Focus no atrapado en modal

```
Síntoma: Tab navega fuera del modal abierto
Fix: Implementar focus trap
```

```javascript
function trapFocus(modal) {
  const focusable = modal.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
  );
  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  modal.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  first?.focus();
}
```

---

## 6. Visual / CSS Errors

### Contenido overflow en mobile

```
Síntoma: Scroll horizontal en viewport móvil
Causa: Elemento con width fijo o padding excesivo
Fix: Usar max-width: 100% o overflow-x: hidden
```

```diff
-.section-wide {
-  width: 1200px;
-}
+.section-wide {
+  width: 100%;
+  max-width: 1200px;
+  margin: 0 auto;
+}
```

### Z-index stacking issue

```
Síntoma: Menú aparece detrás de otros elementos
Fix: Verificar jerarquía de z-index
```

```diff
 .mobile-menu {
-  z-index: 10;
+  z-index: 50;
 }

 .header {
-  z-index: 100;
+  z-index: 40;
 }
```
