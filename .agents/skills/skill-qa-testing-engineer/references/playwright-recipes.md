# Playwright Recipes

## Network Interception

### Mock API Responses in E2E

```typescript
import { test, expect } from "@playwright/test";

test("should display services from mocked API", async ({ page }) => {
  // Intercept API call and return mock data
  await page.route("**/api/services", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        { id: 1, name: "Web Development", price: 500 },
        { id: 2, name: "SEO Optimization", price: 300 },
      ]),
    });
  });

  await page.goto("/");
  await expect(page.locator('[data-testid="service-card"]')).toHaveCount(2);
});

test("should show error state when API fails", async ({ page }) => {
  await page.route("**/api/services", async (route) => {
    await route.fulfill({ status: 500 });
  });

  await page.goto("/");
  await expect(page.locator('[data-testid="error-message"]')).toBeVisible();
});

test("should show loading state", async ({ page }) => {
  // Delay the response to observe loading state
  await page.route("**/api/services", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([]),
    });
  });

  await page.goto("/");
  await expect(page.locator('[data-testid="loading-spinner"]')).toBeVisible();
});
```

## Accessibility Testing with Playwright

```typescript
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Accessibility", () => {
  test("homepage should have no accessibility violations", async ({ page }) => {
    await page.goto("/");

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();

    expect(results.violations).toEqual([]);
  });

  test("contact form should be accessible", async ({ page }) => {
    await page.goto("/");
    await page.click('a[href="#contact"]');

    const results = await new AxeBuilder({ page })
      .include("#contact")
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();

    expect(results.violations).toEqual([]);
  });
});
```

Install: `npm install -D @axe-core/playwright`

## Multi-Page Flow

```typescript
test("should navigate through all pages", async ({ page }) => {
  // Start at homepage
  await page.goto("/");
  await expect(page).toHaveTitle(/Home/);

  // Navigate to services
  await page.click('a[href="/services"]');
  await expect(page).toHaveURL("/services");
  await expect(page.locator("h1")).toContainText("Services");

  // Navigate to specific service
  await page.click('[data-testid="service-card"]:first-child a');
  await expect(page).toHaveURL(/\/services\/.+/);

  // Go back
  await page.goBack();
  await expect(page).toHaveURL("/services");
});
```

## Responsive Testing

```typescript
const viewports = [
  { name: "mobile", width: 375, height: 667 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1280, height: 720 },
  { name: "wide", width: 1920, height: 1080 },
];

for (const viewport of viewports) {
  test(`layout should be correct on ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    });
    await page.goto("/");

    // Mobile: hamburger visible, desktop nav hidden
    if (viewport.width < 768) {
      await expect(page.locator("#menu-toggle")).toBeVisible();
      await expect(page.locator("nav.desktop-nav")).toBeHidden();
    } else {
      await expect(page.locator("#menu-toggle")).toBeHidden();
      await expect(page.locator("nav.desktop-nav")).toBeVisible();
    }

    // Screenshot for visual reference
    await expect(page).toHaveScreenshot(`layout-${viewport.name}.png`, {
      fullPage: true,
      maxDiffPixelRatio: 0.03,
    });
  });
}
```

## SEO Verification

```typescript
test.describe("SEO", () => {
  test("homepage should have correct meta tags", async ({ page }) => {
    await page.goto("/");

    // Title
    const title = await page.title();
    expect(title.length).toBeGreaterThanOrEqual(10);
    expect(title.length).toBeLessThanOrEqual(70);

    // Meta description
    const description = await page.getAttribute(
      'meta[name="description"]',
      "content",
    );
    expect(description).toBeTruthy();
    expect(description!.length).toBeGreaterThanOrEqual(50);
    expect(description!.length).toBeLessThanOrEqual(170);

    // Canonical
    const canonical = await page.getAttribute('link[rel="canonical"]', "href");
    expect(canonical).toBeTruthy();

    // OG tags
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      /.+/,
    );
    await expect(
      page.locator('meta[property="og:description"]'),
    ).toHaveAttribute("content", /.+/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /.+/,
    );

    // H1 count (exactly one)
    const h1Count = await page.locator("h1").count();
    expect(h1Count).toBe(1);
  });

  test("should have valid structured data", async ({ page }) => {
    await page.goto("/");

    const jsonLd = await page.evaluate(() => {
      const scripts = document.querySelectorAll(
        'script[type="application/ld+json"]',
      );
      return Array.from(scripts).map((s) => JSON.parse(s.textContent || "{}"));
    });

    expect(jsonLd.length).toBeGreaterThan(0);

    // Verify Organization exists
    const hasOrg = jsonLd.some((schema) => {
      const graph = schema["@graph"] || [schema];
      return graph.some((item: any) => item["@type"] === "Organization");
    });
    expect(hasOrg).toBe(true);
  });
});
```

## CI Configuration (GitHub Actions)

```yaml
# .github/workflows/test.yml
name: Tests
on: [push, pull_request]

jobs:
  unit-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: npm run test

  e2e-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npm run build
      - run: npm run test:e2e
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
```
