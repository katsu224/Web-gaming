---
name: skill-qa-testing-engineer
description: "Tu misión es garantizar la calidad total. Lee specs-funcionales.md. Genera scripts de Playwright que naveguen por todas las rutas del proyecto. Prueba cada botón, formulario y enlace. Captura errores de consola, errores de red y discrepancias lógicas. Si encuentras errores, documenta cada uno en error-log.md con: Ubicación, Error detectado, y Comportamiento esperado. Triggers: 'run tests', 'test the page', 'check quality', 'verify the build', 'find bugs'."
---

# Skill QA Testing Engineer (Garantía de Calidad Total)

**Misión**: Garantizar calidad total. Lee `specs-funcionales.md`, genera tests automáticos, navega todas las rutas, captura todo error, y documenta hallazgos en `error-log.md`.

## Workflow Completo

```
specs-funcionales.md (INPUT)
         │
         ▼
┌────────────────────────────┐
│  FASE 0: LEER SPECS        │
│  Parsear INT-XXX, selectores│
│  y comportamientos esperados│
└──────────┬─────────────────┘
           │
           ▼
┌────────────────────────────┐
│  FASE 1: GENERAR TESTS     │
│  1 test por cada INT-XXX   │
│  + full-site crawl         │
└──────────┬─────────────────┘
           │
           ▼
┌────────────────────────────┐
│  FASE 2: EJECUTAR          │
│  Playwright + Vitest       │
│  Capturar console + network│
└──────────┬─────────────────┘
           │
           ▼
┌────────────────────────────┐
│  FASE 3: DOCUMENTAR        │
│  error-log.md (OUTPUT)     │
│  → Input para auto-fixer   │
└────────────────────────────┘
```

---

## Fase 0 — Leer specs-funcionales.md

**OBLIGATORIO** antes de escribir cualquier test.

### Proceso

1. Leer `specs-funcionales.md` del proyecto (generado por `skill-project-architect`)
2. Por cada spec `INT-XXX` / `NAV-XXX` / `FORM-XXX` / etc., extraer:
   - **Trigger** → acción de Playwright (`click`, `fill`, `press`)
   - **Selectores** → locators del test
   - **Aserción** → `expect()` statement
3. Generar un archivo `.spec.ts` por categoría

### Mapeo Specs → Playwright

| Campo en Spec                        | Equivalente Playwright                                      |
| ------------------------------------ | ----------------------------------------------------------- |
| `Trigger: Click en #btn`             | `await page.locator('#btn').click()`                        |
| `Trigger: Submit en #form`           | `await page.locator('#form button[type="submit"]').click()` |
| `Trigger: Keydown Escape`            | `await page.keyboard.press('Escape')`                       |
| `Trigger: Scroll > 500px`            | `await page.evaluate(() => window.scrollTo(0, 600))`        |
| `Precondición: Viewport < 768px`     | `await page.setViewportSize({ width: 375, height: 667 })`   |
| `Aserción: expect(el).toBeVisible()` | `await expect(page.locator(sel)).toBeVisible()`             |

### Ejemplo: Spec → Test

```
SPEC:
  ### MOB-001: Open Mobile Menu
  - Trigger: Click en #mobile-menu-btn
  - Precondición: Viewport < 768px
  - Aserción: expect(menu).toBeVisible()
```

```typescript
// Generado automáticamente:
test("MOB-001: Open Mobile Menu", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  await page.locator("#mobile-menu-btn").click();
  await expect(page.locator("#mobile-menu")).toBeVisible();
  await expect(page.locator("#mobile-menu-btn")).toHaveAttribute(
    "aria-expanded",
    "true",
  );
});
```

---

## Fase 1 — Full-Site Crawl con Captura de Errores

Script que navega TODAS las rutas y captura TODO:

```typescript
// tests/e2e/full-crawl.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Full-Site Crawl", () => {
  const routes = ["/"]; // Expand with all routes

  for (const route of routes) {
    test(`${route} — no errors`, async ({ page }) => {
      const consoleErrors: string[] = [];
      const networkErrors: string[] = [];

      page.on("console", (msg) => {
        if (msg.type() === "error")
          consoleErrors.push(`[CONSOLE] ${msg.text()}`);
      });
      page.on("pageerror", (error) => {
        consoleErrors.push(`[EXCEPTION] ${error.message}`);
      });
      page.on("response", (res) => {
        if (res.status() >= 400)
          networkErrors.push(`[${res.status()}] ${res.url()}`);
      });
      page.on("requestfailed", (req) => {
        networkErrors.push(
          `[FAILED] ${req.url()} — ${req.failure()?.errorText}`,
        );
      });

      await page.goto(route, { waitUntil: "networkidle" });

      expect(consoleErrors, `Console errors on ${route}`).toEqual([]);
      expect(networkErrors, `Network errors on ${route}`).toEqual([]);
    });
  }

  test("all anchor links resolve to existing sections", async ({ page }) => {
    await page.goto("/");
    const anchors = await page.locator('a[href^="#"]').all();
    for (const anchor of anchors) {
      const href = await anchor.getAttribute("href");
      if (!href || href === "#") continue;
      await expect(
        page.locator(href),
        `Missing target for ${href}`,
      ).toBeAttached();
    }
  });

  test("all buttons have explicit type", async ({ page }) => {
    await page.goto("/");
    const buttons = await page.locator("button").all();
    const missing: string[] = [];
    for (const btn of buttons) {
      const type = await btn.getAttribute("type");
      if (!type)
        missing.push(
          `<button> "${(await btn.textContent())?.trim()}" — no type`,
        );
    }
    expect(missing, "Buttons without type").toEqual([]);
  });

  test("all images have alt text", async ({ page }) => {
    await page.goto("/");
    const images = await page.locator("img").all();
    const missing: string[] = [];
    for (const img of images) {
      const alt = await img.getAttribute("alt");
      if (!alt?.trim())
        missing.push(`<img src="${await img.getAttribute("src")}"> — no alt`);
    }
    expect(missing, "Images without alt").toEqual([]);
  });
});
```

---

## Fase 2 — Error Log Generation

Después de ejecutar tests, documentar TODOS los errores en `error-log.md`:

```markdown
# Error Log — [Proyecto]

> Generado: [fecha]
> Tests ejecutados: [N] | Pasados: [N] ✅ | Fallidos: [N] ❌

### ERR-001: [Título]

- **Severidad**: 🔴 Crítico | 🟡 Medio | 🟢 Bajo
- **Tipo**: Console | Network | Logic | A11y | Missing Attribute
- **Ubicación**: `src/components/File.astro:L45`
- **Spec**: `MOB-001`
- **Error detectado**: Descripción del error
- **Comportamiento esperado**: Lo que debería pasar
- **Sugerencia de fix**: Cómo corregirlo
```

> [!TIP]
> Consulta [error-log-template.md](references/error-log-template.md) para el template completo y el helper de generación automática.

## Testing Stack

| Tool           | Purpose                  | Scope                                          |
| -------------- | ------------------------ | ---------------------------------------------- |
| **Vitest**     | Unit + integration tests | Functions, schemas, API logic, component logic |
| **Playwright** | E2E + visual regression  | User flows, form submission, visual comparison |

## Setup

### Vitest

```bash
npm install -D vitest @testing-library/dom jsdom
```

```typescript
// vitest.config.ts
import { defineConfig } from "vitest/config";
import { getViteConfig } from "astro/config";

export default getViteConfig({
  test: {
    environment: "jsdom",
    include: ["src/**/*.{test,spec}.{js,ts}"],
    coverage: {
      reporter: ["text", "html"],
      include: ["src/utils/**", "src/schemas/**"],
    },
  },
});
```

### Playwright

```bash
npm install -D @playwright/test
npx playwright install chromium
```

```typescript
// playwright.config.ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  retries: 1,
  webServer: {
    command: "npm run preview",
    port: 4321,
    reuseExistingServer: true,
  },
  use: {
    baseURL: "http://localhost:4321",
    screenshot: "only-on-failure",
    trace: "on-first-retry",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["iPhone 14"] } },
  ],
});
```

## 1. E2E Critical Paths (Playwright)

### Happy Path: Contact Form

```typescript
// tests/e2e/contact-form.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Contact Form - Happy Path", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should submit the form and show success message", async ({ page }) => {
    // 1. Navigate to contact section
    await page.click('a[href="#contact"]');
    await expect(page.locator("#contact")).toBeVisible();

    // 2. Fill the form
    await page.fill("#name", "Juan Pérez");
    await page.fill("#email", "juan@example.com");
    await page.fill(
      "#message",
      "I would like to learn more about your services.",
    );

    // 3. Submit
    await page.click('#contact button[type="submit"]');

    // 4. Verify success
    await expect(page.locator('[data-testid="success-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="success-message"]')).toContainText(
      "sent",
    );
  });

  test("should show validation errors for empty fields", async ({ page }) => {
    await page.click('a[href="#contact"]');
    await page.click('#contact button[type="submit"]');

    // HTML5 validation should prevent submission
    const nameInput = page.locator("#name");
    await expect(nameInput).toHaveAttribute("required", "");

    // Check the field is marked invalid
    const isValid = await nameInput.evaluate(
      (el: HTMLInputElement) => el.validity.valid,
    );
    expect(isValid).toBe(false);
  });

  test("should validate email format", async ({ page }) => {
    await page.click('a[href="#contact"]');
    await page.fill("#name", "Juan");
    await page.fill("#email", "not-an-email");
    await page.fill("#message", "Test message for validation");
    await page.click('#contact button[type="submit"]');

    const emailInput = page.locator("#email");
    const isValid = await emailInput.evaluate(
      (el: HTMLInputElement) => el.validity.valid,
    );
    expect(isValid).toBe(false);
  });
});
```

### Happy Path: Navigation

```typescript
// tests/e2e/navigation.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Navigation", () => {
  test("should navigate to all sections via nav links", async ({ page }) => {
    await page.goto("/");

    const sections = ["about", "services", "testimonials", "contact"];

    for (const section of sections) {
      await page.click(`nav a[href="#${section}"]`);
      await expect(page.locator(`#${section}`)).toBeInViewport();
    }
  });

  test("should show skip-to-content on Tab", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");

    const skipLink = page.locator('a[href="#main-content"]');
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeVisible();
  });

  test("mobile menu should toggle on hamburger click", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");

    const menuButton = page.locator("#menu-toggle");
    await expect(menuButton).toBeVisible();

    await menuButton.click();
    const mobileMenu = page.locator("#mobile-menu");
    await expect(mobileMenu).toBeVisible();

    // Verify aria-expanded
    await expect(menuButton).toHaveAttribute("aria-expanded", "true");
  });
});
```

### Performance Smoke Test

```typescript
// tests/e2e/performance.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Performance", () => {
  test("should load within performance budget", async ({ page }) => {
    const start = Date.now();
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const loadTime = Date.now() - start;

    expect(loadTime).toBeLessThan(3000); // < 3 seconds
  });

  test("should have no CLS issues", async ({ page }) => {
    await page.goto("/");

    const cls = await page.evaluate(() => {
      return new Promise<number>((resolve) => {
        let clsValue = 0;
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!(entry as any).hadRecentInput) {
              clsValue += (entry as any).value;
            }
          }
        });
        observer.observe({ type: "layout-shift", buffered: true });
        setTimeout(() => resolve(clsValue), 3000);
      });
    });

    expect(cls).toBeLessThan(0.1);
  });
});
```

## 2. Visual Regression Testing

### Screenshot Comparison

```typescript
// tests/e2e/visual.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Visual Regression", () => {
  test("homepage should match baseline screenshot", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    // Full page screenshot comparison
    await expect(page).toHaveScreenshot("homepage-full.png", {
      fullPage: true,
      maxDiffPixelRatio: 0.02, // Allow 2% difference
    });
  });

  test("hero section should match design", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator("#hero");

    await expect(hero).toHaveScreenshot("hero-section.png", {
      maxDiffPixelRatio: 0.03,
    });
  });

  test("services section should match design", async ({ page }) => {
    await page.goto("/");
    const services = page.locator("#services");
    await services.scrollIntoViewIfNeeded();

    await expect(services).toHaveScreenshot("services-section.png", {
      maxDiffPixelRatio: 0.03,
    });
  });

  // Mobile visual regression
  test("mobile layout should match design", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    await expect(page).toHaveScreenshot("homepage-mobile.png", {
      fullPage: true,
      maxDiffPixelRatio: 0.03,
    });
  });
});
```

### Managing Baselines

```bash
# Generate initial baseline screenshots
npx playwright test --update-snapshots

# Screenshots saved to: tests/e2e/visual.spec.ts-snapshots/

# Run comparison against baselines
npx playwright test tests/e2e/visual.spec.ts

# If designed changed intentionally, update baselines:
npx playwright test --update-snapshots
```

## 3. Vitest Unit Tests with Mocking

### Mocking API Responses

```typescript
// src/utils/api.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { fetchServices, fetchTestimonials } from "./api";

// Mock global fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe("API Functions", () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  it("should return services on successful fetch", async () => {
    const mockData = [
      { id: 1, name: "Web Development", price: 500 },
      { id: 2, name: "SEO", price: 300 },
    ];

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ data: mockData }),
    });

    const result = await fetchServices();
    expect(result).toEqual(mockData);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("should handle API error gracefully", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
    });

    await expect(fetchServices()).rejects.toThrow("API error: 500");
  });

  it("should handle network failure", async () => {
    mockFetch.mockRejectedValueOnce(new Error("Network error"));

    await expect(fetchServices()).rejects.toThrow("Network error");
  });

  it("should handle empty response", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ data: [] }),
    });

    const result = await fetchServices();
    expect(result).toEqual([]);
  });
});
```

### Testing Zod Schemas

```typescript
// src/schemas/service.test.ts
import { describe, it, expect } from "vitest";
import { serviceSchema } from "./service";

describe("Service Schema", () => {
  it("should validate a correct service", () => {
    const valid = {
      name: "Web Development",
      slug: "web-development",
      description:
        "Professional web development services with modern technologies and best practices.",
      icon: "code",
      features: ["Responsive", "SEO"],
      order: 1,
    };

    const result = serviceSchema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  it("should reject service with short description", () => {
    const invalid = {
      name: "Web",
      slug: "web",
      description: "Too short",
      icon: "code",
      features: ["One"],
      order: 1,
    };

    const result = serviceSchema.safeParse(invalid);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toContain("description");
    }
  });

  it("should reject invalid slug format", () => {
    const invalid = {
      name: "Web Dev",
      slug: "Web Dev!!", // Invalid: spaces and special chars
      description:
        "A valid description that is long enough to pass the minimum length check.",
      icon: "code",
      features: ["One"],
      order: 1,
    };

    const result = serviceSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it("should require at least one feature", () => {
    const noFeatures = {
      name: "Web",
      slug: "web",
      description:
        "A valid description that is long enough to pass the minimum length check.",
      icon: "code",
      features: [], // Empty!
      order: 1,
    };

    const result = serviceSchema.safeParse(noFeatures);
    expect(result.success).toBe(false);
  });
});
```

### Testing Utility Functions

```typescript
// src/utils/formatDate.test.ts
import { describe, it, expect } from "vitest";
import { formatDate, slugify, truncate } from "./helpers";

describe("formatDate", () => {
  it("should format ISO date to locale string", () => {
    expect(formatDate("2026-02-09")).toBe("9 de febrero de 2026");
  });
});

describe("slugify", () => {
  it("should convert to lowercase kebab-case", () => {
    expect(slugify("Hello World!")).toBe("hello-world");
  });

  it("should handle special characters", () => {
    expect(slugify("Café & Résumé")).toBe("cafe-resume");
  });
});

describe("truncate", () => {
  it("should truncate long text with ellipsis", () => {
    const long = "This is a very long description that exceeds the limit";
    expect(truncate(long, 20)).toBe("This is a very long...");
  });

  it("should not truncate short text", () => {
    expect(truncate("Short", 20)).toBe("Short");
  });
});
```

## 4. NPM Scripts

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:crawl": "playwright test tests/e2e/full-crawl.spec.ts",
    "test:visual": "playwright test tests/e2e/visual.spec.ts",
    "test:visual:update": "playwright test tests/e2e/visual.spec.ts --update-snapshots",
    "test:all": "vitest run && playwright test",
    "test:report": "playwright test --reporter=html && playwright show-report"
  }
}
```

## 5. Testing Checklist

```
Before Launch:
  Phase 0 — Specs
  [ ] specs-funcionales.md exists and is up to date
  [ ] All INT-XXX specs have corresponding .spec.ts tests

  Phase 1 — Crawl
  [ ] Full-site crawl passes (0 console errors)
  [ ] Full-site crawl passes (0 network errors)
  [ ] All anchor links resolve to existing sections
  [ ] All buttons have explicit type attribute
  [ ] All images have alt text

  Phase 2 — Unit + Integration
  [ ] All Vitest unit tests pass
  [ ] Zod schemas validated with edge cases
  [ ] API mocks cover: success, error, empty, network failure
  [ ] Coverage: critical utils >= 80%

  Phase 3 — E2E
  [ ] E2E: Contact form happy path passes
  [ ] E2E: Navigation to all sections works
  [ ] E2E: Mobile menu toggle works
  [ ] E2E: Skip-to-content link works

  Phase 4 — Visual + Performance
  [ ] Visual regression: baseline screenshots created
  [ ] Visual regression: desktop + mobile match design
  [ ] Performance: page loads < 3s
  [ ] Performance: CLS < 0.1

  Phase 5 — Output
  [ ] error-log.md generated (or confirmed 0 errors)
  [ ] error-log.md sent to skill-auto-fixer if errors > 0
```

## Resources

- **[playwright-recipes.md](references/playwright-recipes.md)**: Advanced Playwright patterns — network interception, multi-page flows, accessibility testing, and CI configuration.
- **[vitest-patterns.md](references/vitest-patterns.md)**: Vitest mocking strategies, snapshot testing, timer mocking, and testing async code.
- **[error-log-template.md](references/error-log-template.md)**: Template para `error-log.md`, clasificación de errores, ejemplo completo, y helper de generación automática.
