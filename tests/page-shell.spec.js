const { test, expect } = require('@playwright/test');

for (const path of ['/index.html', '/chat.html']) {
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

test('legacy teacher pages retain their usage dialog', async ({ page }) => {
  await page.goto('/agents.html');
  await page.locator('.sidebar .user').click();
  await expect(page.getByRole('dialog', { name: '用量與代幣' })).toBeVisible();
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
