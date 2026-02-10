import { test, expect } from '@playwright/test';

test.describe('Full Site Crawl', () => {
  test('should load homepage and verify critical elements', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        const text = msg.text();
        console.log(`[Browser Error]: ${text}`); // Print to stdout
        errors.push(text);
      }
    });

    // 1. Visit Home
    await page.goto('/');
    
    // 2. Verify Title
    await expect(page).toHaveTitle(/PLAY Gaming|Primera Pagina/i);
    
    // 3. Verify Hero Image (Eager Loaded)
    const heroImg = page.locator('#hero img[loading="eager"]');
    await expect(heroImg).toBeVisible();
    
    // 4. Verify Navbar
    const nav = page.locator('nav');
    await expect(nav).toBeVisible();

    // Allow some time for hydration/islands
    await page.waitForTimeout(1000);
    
    expect(errors, `Found ${errors.length} console errors`).toHaveLength(0);
  });

  test('should navigate to specific sections', async ({ page }) => {
    await page.goto('/');
    
    // Click Discover (should scroll to popular)
    await page.click('text=Discover');
    
    // Wait for URL to update (robustness)
    await page.waitForURL(/.*#popular/);
  });
});
