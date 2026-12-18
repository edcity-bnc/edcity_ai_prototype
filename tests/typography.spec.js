const { test, expect } = require('@playwright/test');

for (const path of ['/index.html', '/agents.html', '/roster.html', '/material-library.html', '/trial-invites.html']) {
  test(`${path}: shared typography can be adjusted without changing page styles`, async ({ page }) => {
    await page.goto(path);
    const title = page.locator('.hero h1').first();
    const description = page.locator('.hero .sub').first();

    await expect(title).toHaveCSS('font-size', '32.4px');
    await expect(description).toHaveCSS('font-size', '16.2px');

    await page.addStyleTag({ content: ':root { --type-page-title-size: 2rem; --type-page-description-size: 1rem; }' });
    await expect(title).toHaveCSS('font-size', '36px');
    await expect(description).toHaveCSS('font-size', '18px');
  });
}

test('subscription badges retain their existing line height', async ({ page }) => {
  await page.goto('/agents.html');
  await expect(page.locator('.lic.sub').first()).toHaveCSS('line-height', '17.856px');
});
