const { test, expect } = require('@playwright/test');

for (const path of ['/index.html', '/chat.html', '/edata-console.html', '/vendor-portal.html']) {
  test(`${path}: application typography requests Noto Sans HK`, async ({ page }) => {
    await page.route('https://fonts.googleapis.com/**', route =>
      route.fulfill({ status: 200, contentType: 'text/css', body: '' })
    );
    const request = page.waitForRequest(request => {
      const url = new URL(request.url());
      return url.hostname === 'fonts.googleapis.com' && url.searchParams.get('family')?.startsWith('Noto Sans HK:');
    });
    await page.goto(path);
    await request;
    await expect(page.locator('body')).toHaveCSS('font-family', /^"Noto Sans HK",/);
  });
}

test('shared shell and usage dialog use the application font', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('.ps-sidebar')).toHaveCSS('font-family', /^"Noto Sans HK",/);
  await page.locator('.ps-user').click();
  await expect(page.locator('.um-modal')).toHaveCSS('font-family', /^"Noto Sans HK",/);
});

test('application remains usable when Google Fonts is unavailable', async ({ page }) => {
  await page.route('https://fonts.googleapis.com/**', route => route.abort());
  await page.goto('/index.html');
  await expect(page.getByRole('heading', { name: '教學工具箱' })).toBeVisible();
  await expect(page.getByRole('button', { name: '評估', exact: true })).toBeVisible();
});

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
