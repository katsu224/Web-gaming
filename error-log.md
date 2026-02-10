# Error Log — primeraPagina

> Generado: 2026-02-10T07:35:00Z
> Test runner: Playwright
> Tests ejecutados: 4 | Pasados: 2 ✅ | Fallidos: 2 ❌

## Resumen de Fallos

| ID          | Spec      | Mensaje de Error                                           | Archivo                        | Sev     |
| :---------- | :-------- | :--------------------------------------------------------- | :----------------------------- | :------ |
| **ERR-001** | `INT-010` | `TimeoutError: page.url()` expected to contain `#popular`  | `tests/e2e/full-crawl.spec.ts` | 🔴 High |
| **ERR-002** | `INT-001` | `Mobile menu should close on link click` but remained open | `src/components/Navbar.astro`  | 🟡 Med  |

## Detalle de Errores

### ERR-001: Navegación Fallida

- **Contexto**: Al hacer click en "Discover" (`a[href="#popular"]`).
- **Comportamiento Observado**: El navegador no actualizó la URL o el scroll no ocurrió correctamente.
- **Posible Causa**: Falta de script para manejar `smooth scroll` y actualización de URL history, o conflicto con comportamiento nativo.

### ERR-002: Mobile Menu UX

- **Contexto**: En vista mobile, al hacer click en un item del menú.
- **Comportamiento Observado**: El menú permanece abierto (`hidden` no se aplica), cubriendo el contenido.
- **Posible Causa**: El script de `Navbar.astro` solo maneja el toggle button, no hay `event delegation` para los links `a[href]`.

## Archivos Afectados

- `src/components/Navbar.astro`
- `src/styles/global.css` (check `scroll-behavior`)
