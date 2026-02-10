---
name: skill-auto-fixer
description: "Actúa como un Senior Debugger. Tu entrada es el error-log.md generado por skill-qa-testing-engineer. Tu objetivo es analizar el código fuente de los archivos reportados, identificar el bug y aplicar la corrección necesaria. Una vez corregido, solicita una nueva ejecución de la skill-qa-testing-engineer para verificar la solución. Triggers: 'fix the errors', 'debug the issues', 'resolve the error log', 'auto-fix', 'apply corrections'."
---

# Skill Auto-Fixer (Senior Debugger)

**Misión**: Leer `error-log.md`, analizar cada bug, aplicar la corrección mínima necesaria, y solicitar re-verificación.

## Workflow

```
error-log.md (INPUT)
       │
       ▼
┌──────────────────────────┐
│  FASE 1: TRIAGE           │
│  Clasificar errores por   │
│  severidad y dependencia  │
└──────────┬───────────────┘
           │
           ▼
┌──────────────────────────┐
│  FASE 2: DIAGNÓSTICO     │
│  Leer código fuente de   │
│  cada archivo reportado  │
└──────────┬───────────────┘
           │
           ▼
┌──────────────────────────┐
│  FASE 3: CORRECCIÓN      │
│  Aplicar fix mínimo      │
│  Documentar cada cambio  │
└──────────┬───────────────┘
           │
           ▼
┌──────────────────────────┐
│  FASE 4: RE-VERIFICACIÓN │
│  Solicitar ejecución de  │
│  skill-qa-testing-engineer│
└──────────────────────────┘
```

---

## Fase 1 — Triage

Leer `error-log.md` y organizar los errores:

### Orden de Resolución

```
1. 🔴 Críticos primero   — Bloquean funcionalidad
2. 🟡 Medios después     — Degradan experiencia
3. 🟢 Bajos al final     — Cosméticos
```

### Análisis de Dependencias

```
Antes de corregir, verificar si los errores están relacionados:

ERR-001: Button sin type → causa submit inesperado
ERR-003: Form submit falla → ¿causado por ERR-001?

Si ERR-001 causa ERR-003:
  → Corregir ERR-001 primero
  → ERR-003 puede resolverse automáticamente
  → Marcar ERR-003 como "Posiblemente resuelto por fix de ERR-001"
```

### Formato de Triage

```markdown
## Triage Report

### Grupo 1 — Corregir primero (dependencias downstream)

- ERR-001 → puede resolver: ERR-003

### Grupo 2 — Independientes

- ERR-002
- ERR-004

### Posiblemente auto-resueltos

- ERR-003 (si ERR-001 se resuelve)
```

---

## Fase 2 — Diagnóstico

Para cada error, seguir este protocolo:

### Checklist de Diagnóstico

```
□ Leer el archivo reportado en la ubicación exacta
□ Entender el contexto (líneas antes y después)
□ Identificar la causa raíz (no el síntoma)
□ Verificar si afecta otros archivos
□ Determinar el fix mínimo necesario
```

### Tipos de Diagnóstico

| Tipo de Error         | Diagnóstico Típico                   | Fix Común                     |
| --------------------- | ------------------------------------ | ----------------------------- |
| **Missing Attribute** | Falta `type`, `alt`, `aria-*`        | Agregar atributo              |
| **Logic**             | Event listener faltante o incorrecto | Agregar/corregir JS           |
| **Console**           | Error de runtime JS                  | Fix en `<script>` tag         |
| **Network**           | URL incorrecta o endpoint faltante   | Corregir URL o crear endpoint |
| **A11y**              | Falta ARIA, contraste, focus         | Agregar atributos ARIA        |
| **Visual**            | CSS incorrecto o responsive roto     | Ajustar estilos               |

### Ejemplo de Diagnóstico

````markdown
### Diagnóstico ERR-001: Button sin type

**Archivo**: src/components/PopularGames.astro:L79
**Código actual**:

```astro
<button class="btn-primary">Buy Now</button>
```
````

**Causa raíz**: El default de `<button>` es `type="submit"`.
Dentro de un formulario, esto causa un submit inesperado.

**Fix necesario**: Agregar `type="button"`
**Impacto**: Solo esta línea. No afecta otros archivos.
**Confianza**: 🟢 Alta — Fix determinístico.

````

---

## Fase 3 — Corrección

### Principios de Corrección

1. **Fix mínimo** — Cambiar solo lo necesario, nunca refactorizar de más
2. **Un fix por error** — Cada corrección es atómica
3. **Documentar diffs** — Mostrar antes/después
4. **No romper lo que funciona** — Verificar que el fix no introduce nuevos bugs
5. **Preservar estilo** — Mantener el estilo de código del proyecto

### Formato de Corrección

```markdown
### FIX ERR-001: Button sin type

**Archivo**: `src/components/PopularGames.astro`
**Línea**: 79

**Antes**:
```html
<button class="btn-primary">Buy Now</button>
````

**Después**:

```html
<button type="button" class="btn-primary">Buy Now</button>
```

**Razón**: `type="button"` previene submit inesperado dentro de forms.

````

### Fixes por Tipo de Error

#### Missing Attribute Fixes

```astro
<!-- Sin type -->
<button class="btn">Click</button>
<!-- ✅ Fix -->
<button type="button" class="btn">Click</button>

<!-- Sin alt -->
<img src="/hero.webp" />
<!-- ✅ Fix -->
<img src="/hero.webp" alt="Hero banner showing game characters" />

<!-- Sin aria-label -->
<button class="icon-btn">✕</button>
<!-- ✅ Fix -->
<button type="button" class="icon-btn" aria-label="Close menu">✕</button>
````

#### Logic Fixes

```javascript
// ❌ Menu no se cierra al click en link
menuLinks.forEach((link) => {
  link.addEventListener("click", () => {
    // Falta: cerrar el menú
    const section = document.querySelector(link.getAttribute("href"));
    section?.scrollIntoView({ behavior: "smooth" });
  });
});

// ✅ Fix: agregar cierre del menú
menuLinks.forEach((link) => {
  link.addEventListener("click", () => {
    mobileMenu.classList.add("hidden");
    menuBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    const section = document.querySelector(link.getAttribute("href"));
    section?.scrollIntoView({ behavior: "smooth" });
  });
});
```

#### Console Error Fixes

```javascript
// ❌ console.log residual
console.log("menu toggled"); // DEBUG - Remove before production

// ✅ Fix: eliminar
// (línea eliminada)
```

---

## Fase 4 — Re-Verificación

### Protocolo Post-Fix

```
1. Aplicar todos los fixes
2. Generar fix-report.md con el resumen de cambios
3. Solicitar ejecución de skill-qa-testing-engineer

Formato de solicitud:
  "Ejecuta skill-qa-testing-engineer para verificar las correcciones
   aplicadas en: [lista de archivos modificados]"
```

### Fix Report Template

```markdown
# Fix Report

> Fecha: [ISO-8601]
> Error Log procesado: error-log.md
> Errores corregidos: [N] de [Total]

## Cambios Aplicados

| Error   | Archivo            | Línea | Fix                            | Estado     |
| ------- | ------------------ | ----- | ------------------------------ | ---------- |
| ERR-001 | PopularGames.astro | L79   | Added `type="button"`          | ✅ Applied |
| ERR-002 | Navbar.astro       | L90   | Added menu close on link click | ✅ Applied |
| ERR-003 | CTABanner.astro    | L20   | Changed href to `#community`   | ✅ Applied |
| ERR-004 | Navbar.astro       | L88   | Removed `console.log`          | ✅ Applied |

## Pendiente Re-Verificación

Ejecutar `npm run test:all` para confirmar:
□ 0 errores en console
□ 0 errores de network
□ Todos los specs INT-XXX pasan
□ error-log.md nuevo muestra 0 errores
```

### Ciclo de Vida Completo

```
skill-project-architect  →  specs-funcionales.md
                                     │
                                     ▼
skill-qa-testing-engineer →  error-log.md
                                     │
                                     ▼
skill-auto-fixer          →  fix-report.md
                                     │
                                     ▼
skill-qa-testing-engineer →  ✅ 0 errors (o nuevo ciclo)
```

---

## Reglas de Seguridad

```
NUNCA:
  ❌ Eliminar código funcional como "fix"
  ❌ Cambiar lógica de negocio sin confirmación
  ❌ Modificar archivos no reportados en error-log.md
  ❌ Introducir nuevas dependencias para un fix
  ❌ Refactorizar como parte de un fix

SIEMPRE:
  ✅ Hacer el cambio mínimo posible
  ✅ Documentar antes/después
  ✅ Solicitar re-verificación
  ✅ Marcar fixes con baja confianza para revisión humana
```

---

## Resources

- **[fix-patterns.md](references/fix-patterns.md)**: Catálogo completo de patrones de bugs comunes y sus correcciones.
