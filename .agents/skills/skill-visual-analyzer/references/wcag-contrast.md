# WCAG Contrast Reference

## Contrast Ratio Requirements

| Level         | Normal Text (< 18px) | Large Text (>= 18px bold / >= 24px) | UI Components |
| ------------- | -------------------- | ----------------------------------- | ------------- |
| AA (required) | 4.5:1                | 3:1                                 | 3:1           |
| AAA (ideal)   | 7:1                  | 4.5:1                               | N/A           |

## Contrast Calculation Formula

```
Relative Luminance:
  L = 0.2126 * R + 0.7152 * G + 0.0722 * B

  Where R, G, B are linearized:
    value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ^ 2.4

Contrast Ratio:
  ratio = (L_lighter + 0.05) / (L_darker + 0.05)
```

---

## Pre-Validated Color Pairs

### Dark Text on Light Backgrounds

| Text      | Background | Ratio  | AA   | AAA  |
| --------- | ---------- | ------ | ---- | ---- |
| `#0f172a` | `#ffffff`  | 16.8:1 | PASS | PASS |
| `#1e293b` | `#ffffff`  | 12.6:1 | PASS | PASS |
| `#334155` | `#ffffff`  | 8.2:1  | PASS | PASS |
| `#475569` | `#ffffff`  | 5.9:1  | PASS | NO   |
| `#64748b` | `#ffffff`  | 4.6:1  | PASS | NO   |
| `#94a3b8` | `#ffffff`  | 3.0:1  | NO   | NO   |

### Light Text on Dark Backgrounds

| Text      | Background | Ratio  | AA   | AAA  |
| --------- | ---------- | ------ | ---- | ---- |
| `#ffffff` | `#0f172a`  | 16.8:1 | PASS | PASS |
| `#f8fafc` | `#0f172a`  | 16.0:1 | PASS | PASS |
| `#e2e8f0` | `#0f172a`  | 13.2:1 | PASS | PASS |
| `#cbd5e1` | `#0f172a`  | 10.3:1 | PASS | PASS |
| `#94a3b8` | `#0f172a`  | 5.6:1  | PASS | NO   |

### Brand Colors on White

| Color      | Hex       | vs White | AA Normal | Fix                         |
| ---------- | --------- | -------- | --------- | --------------------------- |
| Blue       | `#2563eb` | 4.6:1    | PASS      | —                           |
| Blue Dark  | `#1d4ed8` | 5.8:1    | PASS      | —                           |
| Blue Light | `#60a5fa` | 2.4:1    | FAIL      | Use on dark bg only         |
| Purple     | `#7c3aed` | 4.8:1    | PASS      | —                           |
| Amber      | `#f59e0b` | 2.1:1    | FAIL      | Darken to `#b45309` (4.5:1) |
| Green      | `#22c55e` | 2.3:1    | FAIL      | Darken to `#15803d` (4.6:1) |
| Red        | `#ef4444` | 3.0:1    | FAIL      | Darken to `#dc2626` (4.5:1) |

---

## Dark Mode Contrast Pairs

Validaciones específicas para fondos oscuros del proyecto gaming:

### Colores de texto sobre backgrounds oscuros

| Text      | Background           | Ratio  | AA   | Uso                  |
| --------- | -------------------- | ------ | ---- | -------------------- |
| `#ffffff` | `#060613` (dark-900) | 18.5:1 | PASS | Headings principales |
| `#f8fafc` | `#060613` (dark-900) | 17.8:1 | PASS | Texto body principal |
| `#e2e8f0` | `#060613` (dark-900) | 14.9:1 | PASS | Texto secundario     |
| `#94a3b8` | `#060613` (dark-900) | 5.8:1  | PASS | Texto muted          |
| `#64748b` | `#060613` (dark-900) | 3.9:1  | NO   | ⚠️ Solo texto grande |
| `#ffffff` | `#0a0a1f` (dark-800) | 17.6:1 | PASS | Cards, secciones alt |
| `#94a3b8` | `#0a0a1f` (dark-800) | 5.5:1  | PASS | Muted en cards       |
| `#ffffff` | `#10102b` (dark-700) | 16.1:1 | PASS | Surfaces elevadas    |
| `#94a3b8` | `#10102b` (dark-700) | 5.1:1  | PASS | Muted en modals      |
| `#64748b` | `#10102b` (dark-700) | 3.5:1  | NO   | ⚠️ Solo texto grande |
| `#ffffff` | `#1a1a3e` (dark-600) | 13.8:1 | PASS | Borders activos      |

### Neon / Glow Colors sobre fondos oscuros

| Color Neon           | Hex       | vs `#060613` | AA   | Notas                               |
| -------------------- | --------- | ------------ | ---- | ----------------------------------- |
| Cyan (accent)        | `#00f0ff` | 12.1:1       | PASS | ✅ Excelente para headings y CTAs   |
| Cyan claro           | `#67e8f9` | 11.4:1       | PASS | ✅ Bueno para texto secondary       |
| Purple (primary-500) | `#6c5ce7` | 4.5:1        | PASS | ⚠️ Justo en el límite AA            |
| Purple claro         | `#7a82ff` | 5.1:1        | PASS | ✅ Mejor que 500 para texto         |
| Purple oscuro        | `#5b3fcf` | 3.2:1        | NO   | ❌ Solo para UI grande o decorativo |
| Pink accent          | `#f72fff` | 5.8:1        | PASS | ✅ Válido como accent text          |
| Blue accent          | `#4361ee` | 4.6:1        | PASS | ✅ Válido para links                |

#### Recomendación para colores neon

```
✅ USAR como texto cuando ratio >= 4.5:1:
  - Cyan #00f0ff sobre dark backgrounds → siempre seguro
  - Primary-400 #7a82ff → preferir sobre primary-500 para texto

⚠️ USAR SOLO DECORATIVO cuando ratio < 4.5:1:
  - Purple-600 #5b3fcf → glow effects, borders, sombras
  - Gradientes neon → backgrounds, no texto

❌ NUNCA USAR como color de body text:
  - Colores con ratio < 3:1 contra el fondo
```

---

## Semantic Token Mapping — Light ↔ Dark Theme

Si el diseño necesita soportar ambos temas:

| Rol Semántico   | Token CSS             | Light Theme | Dark Theme |
| --------------- | --------------------- | ----------- | ---------- |
| Fondo base      | `--color-bg`          | `#ffffff`   | `#060613`  |
| Fondo elevado   | `--color-surface`     | `#f8fafc`   | `#10102b`  |
| Fondo alternado | `--color-bg-alt`      | `#f1f5f9`   | `#0a0a1f`  |
| Texto principal | `--color-text`        | `#0f172a`   | `#f8fafc`  |
| Texto muted     | `--color-text-muted`  | `#475569`   | `#94a3b8`  |
| Texto sutil     | `--color-text-subtle` | `#64748b`   | `#64748b`  |
| Borde           | `--color-border`      | `#e2e8f0`   | `#1a1a3e`  |
| Borde activo    | `--color-border-act`  | `#6c5ce7`   | `#7a82ff`  |
| Primary action  | `--color-interactive` | `#6c5ce7`   | `#6c5ce7`  |
| Primary hover   | `--color-int-hover`   | `#5b3fcf`   | `#7a82ff`  |

### Implementación con CSS

```css
/* Light (default) */
:root {
  --color-bg: #ffffff;
  --color-text: #0f172a;
  --color-surface: #f8fafc;
  /* ... */
}

/* Dark */
:root.dark,
[data-theme="dark"] {
  --color-bg: #060613;
  --color-text: #f8fafc;
  --color-surface: #10102b;
  /* ... */
}
```

---

## Quick Fix Strategies

### When Primary Color Fails Contrast

```
Option 1: Separate decorative vs text usage
  --color-primary: #6c5ce7;       /* decorative elements, backgrounds */
  --color-primary-text: #7a82ff;  /* text, passes AA on dark bg */

Option 2: Use on appropriate background
  --color-primary-500: #6c5ce7;   /* passes on #060613 (4.5:1) */
  --color-primary-500 on #10102b; /* may fail (3.8:1) → use 400 instead */

Option 3: Add glow for perceived contrast
  text-shadow: 0 0 12px rgba(108, 92, 231, 0.5);
  /* Increases perceived readability without changing the color */

Option 4: Semi-transparent overlay on images
  background: linear-gradient(rgba(6,6,19,0.7), rgba(6,6,19,0.9));
  /* Darkens image background to ensure text contrast */
```

### Automated Check Pattern

```
For each color token:
  1. Test against --color-bg (main background)
  2. Test against --color-surface (cards, modals)
  3. Test against --color-bg-alt (alternate sections)
  4. Log: "primary-500 on dark-900: 4.5:1 AA-PASS"
  5. If FAIL: suggest next-lighter shade or alternative
```
