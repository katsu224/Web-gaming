# WCAG Contrast Reference

## Contrast Ratio Requirements

| Level         | Normal Text (< 18px) | Large Text (>= 18px bold / >= 24px) | UI Components |
| ------------- | -------------------- | ----------------------------------- | ------------- |
| AA (required) | 4.5:1                | 3:1                                 | 3:1           |
| AAA (ideal)   | 7:1                  | 4.5:1                               | N/A           |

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

## Quick Fix Strategies

### When Primary Color Fails Contrast

```
Option 1: Darken the color for text, keep original for large decorative elements
  --color-primary: #2563eb;       /* decorative use */
  --color-primary-text: #1d4ed8;  /* text use, passes AA */

Option 2: Use on dark background instead
  --color-primary-light: #60a5fa; /* fails on white, passes on #0f172a (8.3:1) */

Option 3: Add text shadow for readability on images
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
```

### Automated Check Pattern

When generating tokens, validate each pair:

```
For each color token:
  1. Test against --color-bg (main background)
  2. Test against --color-bg-alt (alternate background)
  3. Test against --color-bg-dark (dark sections)
  4. Log result: "color-primary on bg: 4.6:1 AA-PASS"
  5. If FAIL: suggest darkened/lightened alternative
```
