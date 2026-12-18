const { test, expect } = require('@playwright/test');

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
