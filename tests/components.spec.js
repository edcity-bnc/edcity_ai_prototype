const { test, expect } = require('@playwright/test');

for (const path of ['/index.html', '/agents.html', '/material-library.html']) {
  test(`${path}: header layout is controlled by the shared stylesheet`, async ({ page }) => {
    await page.route('**/components.css', async route => {
      const response = await route.fetch();
      const css = await response.text();
      await route.fulfill({ response, body: `${css}\n.shared-page-head { gap: 37px; }` });
    });
    await page.goto(path);
    await expect(page.locator('.hero .page-head')).toHaveCSS('gap', '37px');
  });
}

test('library header keeps its upload action accessible on narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/material-library.html');
  const heading = page.getByRole('heading', { name: '校本教材庫' });
  const upload = page.getByRole('button', { name: '⬆ 上載教材' });
  const headingBox = await heading.boundingBox();
  const uploadBox = await upload.boundingBox();
  expect(headingBox).not.toBeNull();
  expect(uploadBox).not.toBeNull();
  expect(uploadBox.y).toBeGreaterThan(headingBox.y + headingBox.height);
  expect(uploadBox.x + uploadBox.width).toBeLessThanOrEqual(320);
  await upload.click();
  await expect(page.locator('#upPanel')).toBeVisible();
});

test('toolbox pills still filter the tools', async ({ page }) => {
  await page.goto('/index.html');
  const assessment = page.getByRole('button', { name: '評估', exact: true });
  await assessment.click();
  await expect(assessment).toHaveClass(/on/);
  await expect(page.getByRole('button', { name: 'AI 批改' })).toBeVisible();
  await expect(page.getByRole('button', { name: '教案生成器' })).toHaveCount(0);
});

test('marketplace pills still switch sources', async ({ page }) => {
  await page.goto('/agents.html');
  const edHub = page.getByRole('button', { name: '🧑‍🏫 EdHub' });
  await edHub.click();
  await expect(edHub).toHaveClass(/on/);
  await expect(page.getByRole('button', { name: '🏫 校本' })).toBeVisible();
});

test('library pills still filter materials', async ({ page }) => {
  await page.goto('/material-library.html');
  const source = page.getByRole('button', { name: '🧺 組合教材' });
  await source.click();
  await expect(source).toHaveClass(/on/);
  await expect(page.locator('#tbody')).toContainText('散文閱讀理解工作紙');
  await expect(page.locator('#tbody')).not.toContainText('支援組工作紙 v2');
});

test('library upload button opens and closes its panel', async ({ page }) => {
  await page.goto('/material-library.html');
  const upload = page.getByRole('button', { name: '⬆ 上載教材' });
  await upload.click();
  await expect(page.locator('#upPanel')).toBeVisible();
  await upload.click();
  await expect(page.locator('#upPanel')).toBeHidden();
});

test('shared buttons preserve the grouping action', async ({ page }) => {
  await page.goto('/groups.html');
  await page.getByRole('button', { name: '＋ 新增分組' }).click();
  await expect(page.locator('#toast')).toHaveText('建立新分組');
  await expect(page.locator('#toast')).toBeVisible();
});

test('shared ghost buttons preserve subscription details', async ({ page }) => {
  await page.goto('/subscriptions.html');
  await page.locator('#detailBtn').click();
  await expect(page.locator('#directTrialDetail')).toBeVisible();
});
