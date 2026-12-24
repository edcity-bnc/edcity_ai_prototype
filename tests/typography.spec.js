const { test, expect } = require('@playwright/test');

for (const path of ['/toolbox.html', '/index.html', '/edata-console.html', '/vendor-portal.html']) {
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
  await page.goto('/toolbox.html');
  await expect(page.locator('.ps-sidebar')).toHaveCSS('font-family', /^"Noto Sans HK",/);
  await page.locator('.ps-user').click();
  await expect(page.locator('.um-modal')).toHaveCSS('font-family', /^"Noto Sans HK",/);
});

test('main headlines use the bundled English typeface with a Chinese fallback', async ({ page }) => {
  for (const path of ['/poc-hub.html', '/marking.html', '/agents.html']) {
    await page.goto(path);
    const title = page.locator('.page-head .ph-text > h1').first();
    await expect(title).toHaveCSS('font-family', /^Aspekta, "Noto Sans HK",/);
    const fonts = await page.evaluate(async () => {
      const loaded = await document.fonts.load('700 40px Aspekta', 'AI');
      return loaded.map(font => ({ status: font.status, unicodeRange: font.unicodeRange }));
    });
    expect(fonts).toEqual([{ status: 'loaded', unicodeRange: 'U+0-24F, U+1E00-1EFF, U+20AC' }]);
    await expect(page.locator('body')).toHaveCSS('font-family', /^"Noto Sans HK",/);
  }
});

test('application remains usable when Google Fonts is unavailable', async ({ page }) => {
  await page.route('https://fonts.googleapis.com/**', route => route.abort());
  await page.goto('/toolbox.html');
  await expect(page.getByRole('heading', { name: '教學工具箱' })).toBeVisible();
  await expect(page.getByRole('button', { name: '評估', exact: true })).toBeVisible();
});

for (const path of ['/agents.html', '/roster.html', '/material-library.html', '/trial-invites.html']) {
  test(`${path}: shared typography can be adjusted without changing page styles`, async ({ page }) => {
    await page.goto(path);
    const title = page.locator('.hero h1').first();
    const description = page.locator('.hero .sub').first();

    await expect(title).toHaveCSS('font-size', '40px');
    await expect(description).toHaveCSS('font-size', '18px');

    await page.addStyleTag({ content: ':root { --type-page-title-size: 2rem; --type-page-description-size: 1rem; }' });
    await expect(title).toHaveCSS('font-size', '36px');
    await expect(description).toHaveCSS('font-size', '18px');
  });
}

test('toolbox pilot uses the Figma HK typography and branded colors', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/toolbox.html');
  const title = page.locator('.hero h1');
  const description = page.locator('.hero .sub');
  const selectedSubject = page.getByRole('button', { name: '科學', exact: true });

  await expect(title).toHaveCSS('font-size', '40px');
  await expect(title).toHaveCSS('font-weight', '700');
  await expect(title).toHaveCSS('line-height', '56px');
  await expect(title).toHaveCSS('letter-spacing', '2px');
  await expect(title).toHaveCSS('color', 'rgb(9, 35, 64)');
  await expect(description).toHaveCSS('font-size', '18px');
  await expect(description).toHaveCSS('line-height', '28.8px');
  await expect(description).toHaveCSS('letter-spacing', '0.5px');
  await expect(description).toHaveCSS('color', 'rgb(9, 35, 64)');
  await expect(selectedSubject).toHaveCSS('background-color', 'rgb(11, 92, 160)');

  await page.setViewportSize({ width: 375, height: 900 });
  await expect(title).toHaveCSS('font-size', '22px');
  await expect(title).toHaveCSS('line-height', '30.8px');
  await expect(title).toHaveCSS('letter-spacing', '-0.5px');
  await expect(description).toHaveCSS('font-size', '16.5px');
  await expect(description).toHaveCSS('line-height', '26.4px');
  await expect(description).toHaveCSS('letter-spacing', 'normal');
});

for (const path of [
  '/agents.html', '/dept-trial-evaluations.html', '/dept.html', '/edata-console.html',
  '/eddata-console.html', '/group-access-requests.html', '/groups.html', '/toolbox.html',
  '/insights.html', '/marking.html', '/material-library.html', '/materials.html',
  '/records-console.html', '/roster.html', '/student.html', '/subscriptions.html',
  '/tags.html', '/tool-form.html', '/trial-invites.html', '/usage-report.html',
  '/vendor-data-console.html', '/vendor-portal.html', '/vetting.html'
]) {
  test(`${path}: application heading and description use the approved baseline`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(path);
    const title = page.locator('h1').first();
    const description = page.locator('.page-head .ph-text > .sub, .wrap > .sub').first();

    await expect(title).toHaveCSS('font-size', '40px');
    await expect(title).toHaveCSS('font-weight', '700');
    await expect(title).toHaveCSS('line-height', '56px');
    await expect(title).toHaveCSS('color', 'rgb(9, 35, 64)');
    await expect(description).toHaveCSS('font-size', '18px');
    await expect(description).toHaveCSS('color', 'rgb(9, 35, 64)');
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(241, 245, 249)');

    await page.setViewportSize({ width: 375, height: 900 });
    await expect(title).toHaveCSS('font-size', '22px');
    await expect(title).toHaveCSS('line-height', '30.8px');
    await expect(description).toHaveCSS('font-size', '16.5px');
    await expect(description).toHaveCSS('line-height', '26.4px');
  });
}

test('chat keeps its image-based heading while using the shared colors', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('.hero-chat h1')).toHaveCSS('line-height', '0px');
  await expect(page.locator('.hero-chat h1 img')).toBeVisible();
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(241, 245, 249)');
});

test('subscription badges retain their existing line height', async ({ page }) => {
  await page.goto('/agents.html');
  await expect(page.locator('.lic.sub').first()).toHaveCSS('line-height', '17.856px');
});
