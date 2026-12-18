const { test, expect } = require('@playwright/test');

for (const path of ['/index.html', '/chat.html', '/agents.html', '/material-library.html', '/trial-invites.html']) {
  test(`${path}: profile opens and closes the usage dialog`, async ({ page }) => {
    await page.goto(path);
    await page.locator('.ps-user').click();
    await expect(page.getByRole('dialog', { name: '用量與代幣' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: '用量與代幣' })).toBeHidden();
    await page.locator('.ps-user').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: '用量與代幣' })).toBeVisible();
  });
}

test('teacher shell reflects navigation and feature flags', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('.ps-nav a[href="index.html"]')).toHaveClass(/active/);
  await expect(page.locator('.ps-nav a[href="trial-invites.html"]')).toBeHidden();
  await page.getByRole('button', { name: '🧭 示範導覽' }).click();
  await expect(page.locator('.dn-panel a[href="roster.html"]')).toBeVisible();
  await page.locator('.ps-nav a[href="chat.html"]').click();
  await expect(page).toHaveURL(/\/chat\.html$/);
  await expect(page.locator('.ps-nav a[href="chat.html"]')).toHaveClass(/active/);
});

test('school admin can return to the teacher workspace', async ({ page }) => {
  await page.goto('/roster.html');
  await page.getByRole('link', { name: '← 返回 EdCity.ai' }).click();
  await expect(page).toHaveURL(/\/index\.html$/);
});

for (const path of ['/agents.html', '/material-library.html', '/trial-invites.html']) {
  test(`${path}: shared sidebar selects the current page`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator(`.ps-nav a[href="${path.slice(1)}"]`)).toHaveClass(/active/);
    await page.setViewportSize({ width: 700, height: 900 });
    await expect(page.locator('.ps-sidebar')).toBeHidden();
  });
}

test('trial invitations keep their feature flag and class switcher', async ({ page }) => {
  await page.goto('/trial-invites.html');
  await expect(page.getByText('此功能目前未開放')).toBeVisible();
  await expect(page.locator('.ps-nav a[href="trial-invites.html"]')).toBeHidden();

  await page.route('**/feature-flags.js', async route => {
    const response = await route.fetch();
    const source = await response.text();
    expect(source).toContain('toolTrial: false');
    await route.fulfill({ response, body: source.replace('toolTrial: false', 'toolTrial: true') });
  });
  await page.reload();
  await expect(page.locator('.ps-nav a[href="trial-invites.html"]')).toBeVisible();
  await page.locator('#classBtn').click();
  await page.locator('.class-opt').filter({ hasText: '中一丙班' }).click();
  await expect(page.locator('#classLabel')).toHaveText('中一丙班');
});

test('teacher sidebar retains its mobile layout', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 900 });
  await page.goto('/index.html');
  await expect(page.locator('.ps-sidebar')).toBeHidden();
  await expect(page.getByRole('heading', { name: '教學工具箱' })).toBeVisible();
});

test('a failed shell utility load is reported', async ({ page }) => {
  await page.route('**/usage-modal.js', route => route.abort());
  const messages = [];
  page.on('console', message => {
    if (message.type() === 'error') messages.push(message.text());
  });
  await page.goto('/index.html');
  await expect.poll(() => messages.join('\n')).toContain('Unable to load usage-modal.js');
  await expect(page.locator('.ps-user')).toBeDisabled();
});
