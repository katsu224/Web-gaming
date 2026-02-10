# Error Log Template — Referencia

## Estructura del Documento

```markdown
# Error Log — [Nombre del Proyecto]

> Generado: [fecha ISO]
> Test runner: Playwright [versión]
> Tests ejecutados: [N] | Pasados: [N] ✅ | Fallidos: [N] ❌ | Skipped: [N] ⏭️

## Resumen

| Severidad                           | Count |
| ----------------------------------- | ----- |
| 🔴 Crítico (bloquea funcionalidad)  | X     |
| 🟡 Medio (degradada pero funcional) | X     |
| 🟢 Bajo (cosmético / mejora)        | X     |

---
```

## Template de Error

```markdown
### ERR-001: [Título descriptivo del error]

- **Severidad**: 🔴 Crítico
- **Tipo**: Console | Network | Logic | A11y | Visual | Missing Attribute
- **Spec relacionada**: `MOB-001` (o N/A si fue detectado en crawl)
- **Ubicación**: `src/components/Navbar.astro:L85`
- **Ruta**: `/` (página donde ocurre)
- **Error detectado**: `<button> sin type attribute causa submit inesperado`
- **Comportamiento esperado**: `Todo <button> debe tener type="button" o type="submit"`
- **Evidencia**: Console error / Screenshot / Test output
- **Sugerencia de fix**: `Agregar type="button" al botón en línea 85`
```

---

## Clasificación de Errores

### Por Tipo

| Tipo                  | Descripción                                 | Ejemplo                                   |
| --------------------- | ------------------------------------------- | ----------------------------------------- |
| **Console**           | Errores en `console.error` o excepciones JS | `TypeError: Cannot read property 'click'` |
| **Network**           | Responses 4xx/5xx o requests fallidos       | `404 on /api/subscribe`                   |
| **Logic**             | Comportamiento no coincide con spec         | `Menu no se cierra al click en link`      |
| **A11y**              | Violaciones de accesibilidad                | `<img> sin alt`, `button sin aria-label`  |
| **Visual**            | Discrepancia visual vs diseño               | `Hero section misaligned on mobile`       |
| **Missing Attribute** | Atributos HTML faltantes                    | `<button> sin type`, `<a> sin href`       |

### Por Severidad

| Severidad      | Criterio                                                                              |
| -------------- | ------------------------------------------------------------------------------------- |
| 🔴 **Crítico** | Bloquea funcionalidad core: formulario no envía, navegación rota, JS crash            |
| 🟡 **Medio**   | Funcionalidad degradada: animación rota, estado visual incorrecto, a11y warning       |
| 🟢 **Bajo**    | Cosmético o mejora: spacing inconsistente, missing hover effect, console.log olvidado |

---

## Ejemplo Completo

```markdown
# Error Log — Play Gaming Landing

> Generado: 2026-02-10T12:00:00Z
> Test runner: Playwright 1.50.0
> Tests ejecutados: 24 | Pasados: 20 ✅ | Fallidos: 4 ❌

## Resumen

| Severidad  | Count |
| ---------- | ----- |
| 🔴 Crítico | 1     |
| 🟡 Medio   | 2     |
| 🟢 Bajo    | 1     |

---

### ERR-001: Buy Now button triggers form submit

- **Severidad**: 🔴 Crítico
- **Tipo**: Missing Attribute
- **Spec relacionada**: `BTN-001`
- **Ubicación**: `src/components/PopularGames.astro:L79`
- **Ruta**: `/`
- **Error detectado**: `<button class="btn-primary">Buy Now</button>` no tiene `type` attribute. Default es `type="submit"`, causa form submission inesperada si está dentro de un `<form>`.
- **Comportamiento esperado**: `<button type="button">` para acciones que NO son form submit.
- **Sugerencia de fix**: Agregar `type="button"` en línea 79.

### ERR-002: Mobile menu no se cierra al click en link

- **Severidad**: 🟡 Medio
- **Tipo**: Logic
- **Spec relacionada**: `MOB-002`
- **Ubicación**: `src/components/Navbar.astro:L90-95`
- **Ruta**: `/` (viewport 375px)
- **Error detectado**: Al hacer click en un nav link dentro del mobile menu, el menú permanece abierto.
- **Comportamiento esperado**: El menú debe cerrarse y hacer smooth scroll a la sección.
- **Sugerencia de fix**: Agregar event listener en `#mobile-menu a` que cierre el menú.

### ERR-003: CTA Banner link es no-op

- **Severidad**: 🟡 Medio
- **Tipo**: Logic
- **Spec relacionada**: N/A (detectado en crawl)
- **Ubicación**: `src/components/CTABanner.astro:L20`
- **Ruta**: `/`
- **Error detectado**: `<a href="#">Join Community</a>` no tiene destino real.
- **Comportamiento esperado**: Debería linkear a `#community` o abrir un modal de registro.
- **Sugerencia de fix**: Cambiar `href="#"` por `href="#community"` o implementar modal.

### ERR-004: Console.log residual en producción

- **Severidad**: 🟢 Bajo
- **Tipo**: Console
- **Spec relacionada**: N/A
- **Ubicación**: `src/components/Navbar.astro:L88`
- **Ruta**: `/`
- **Error detectado**: `console.log('menu toggled')` aparece en consola.
- **Comportamiento esperado**: No debe haber console.log en producción.
- **Sugerencia de fix**: Eliminar la línea de debug.
```

---

## Helper: Generación Automática

Script de Playwright para generar el error log programáticamente:

```typescript
// tests/e2e/generate-error-log.spec.ts
import { test } from "@playwright/test";
import * as fs from "fs";

const errors: Array<{
  id: string;
  title: string;
  severity: string;
  type: string;
  location: string;
  route: string;
  error: string;
  expected: string;
  fix: string;
}> = [];

let errorCount = 0;

function addError(data: Omit<(typeof errors)[0], "id">) {
  errorCount++;
  errors.push({ id: `ERR-${String(errorCount).padStart(3, "0")}`, ...data });
}

test.afterAll(async () => {
  if (errors.length === 0) {
    fs.writeFileSync("error-log.md", "# Error Log\n\n✅ No errors found!\n");
    return;
  }

  const critical = errors.filter((e) => e.severity === "🔴").length;
  const medium = errors.filter((e) => e.severity === "🟡").length;
  const low = errors.filter((e) => e.severity === "🟢").length;

  let md = `# Error Log\n\n`;
  md += `> Generated: ${new Date().toISOString()}\n`;
  md += `> Errors found: ${errors.length}\n\n`;
  md += `| Severidad | Count |\n|---|---|\n`;
  md += `| 🔴 Crítico | ${critical} |\n`;
  md += `| 🟡 Medio | ${medium} |\n`;
  md += `| 🟢 Bajo | ${low} |\n\n---\n\n`;

  for (const err of errors) {
    md += `### ${err.id}: ${err.title}\n`;
    md += `- **Severidad**: ${err.severity}\n`;
    md += `- **Tipo**: ${err.type}\n`;
    md += `- **Ubicación**: \`${err.location}\`\n`;
    md += `- **Ruta**: \`${err.route}\`\n`;
    md += `- **Error detectado**: ${err.error}\n`;
    md += `- **Comportamiento esperado**: ${err.expected}\n`;
    md += `- **Sugerencia de fix**: ${err.fix}\n\n`;
  }

  fs.writeFileSync("error-log.md", md);
  console.log(`📝 error-log.md generated with ${errors.length} errors`);
});
```
