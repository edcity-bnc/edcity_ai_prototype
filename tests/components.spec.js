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

test('library table stays inside a keyboard-scrollable region on narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/material-library.html');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const region = page.getByRole('region', { name: '教材清單' });
  await region.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => region.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  await expect(region.getByRole('link', { name: '重新開啟' }).first()).toBeAttached();
});

test('toolbox pills still filter the tools', async ({ page }) => {
  await page.goto('/index.html');
  const assessment = page.getByRole('button', { name: '評估', exact: true });
  await assessment.click();
  await expect(assessment).toHaveClass(/on/);
  await expect(page.getByRole('button', { name: 'AI 批改' })).toBeVisible();
  await expect(page.getByRole('button', { name: '教案生成器' })).toHaveCount(0);
});

test('science toolbox offers the real resources at either level without claiming suitability', async ({ page }) => {
  await page.goto('/index.html');
  await page.getByRole('button', { name: '科學', exact: true }).click();
  const resources = [
    ['Figure Lab', 'https://enzyme-workshop-figurelab-groupsync.netlify.app/'],
    ['Catalase Lab', 'https://enzyme-workshop-catalase-kennedy.netlify.app/'],
    ['Amylase Lab', 'https://enzyme-workshop-amylaselab.netlify.app/'],
    ['Remix Amylase Lab', 'https://enzyme-workshop-remix-amylaselab.netlify.app/'],
    ['Pancreatic Protease Investigation', 'https://script.google.com/macros/s/AKfycbzpBwrLJBWYZhXzxR_Q4lo31lC3swnmVjZQu4O1BP68OHVwfF7b9kD1iT0Me0Dnu4GT/exec'],
    ['Experimental Design 資源', 'https://drive.google.com/drive/folders/1PG3va5LuD8lKjqJOmlhoGuZMEOvcbuv7'],
    ['Poster Studio', 'https://enzyme-workshop-poster-studio.netlify.app/']
  ];

  for (const [name, url] of resources) {
    const card = page.getByRole('link').filter({ has: page.getByRole('heading', { name, exact: true }) });
    await expect(card).toBeVisible();
    await expect(card).toHaveAttribute('href', url);
    await expect(card).toHaveAttribute('target', '_blank');
    await expect(card).toHaveAttribute('rel', /noopener/);
    await expect(card).toContainText('學段未註明');
  }
  await expect(page.locator('#resultCount')).toContainText('部分工具學段未註明');
  await page.getByRole('button', { name: '🎓 中學' }).click();
  for (const [name] of resources) {
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  }
  await page.getByRole('button', { name: '課堂準備', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Figure Lab', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '全部工具', exact: true }).click();
  await page.locator('#searchInput').fill('Catalase');
  await expect(page.getByRole('heading', { name: 'Catalase Lab', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Figure Lab', exact: true })).toHaveCount(0);
});

test('science toolbox cards fit narrow viewports', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/index.html');
  await page.getByRole('button', { name: '科學', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Pancreatic Protease Investigation', exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('science resource opens by keyboard in a new tab', async ({ page, context }) => {
  await context.route('https://enzyme-workshop-figurelab-groupsync.netlify.app/', route =>
    route.fulfill({ contentType: 'text/html', body: 'Figure Lab' })
  );
  await page.goto('/index.html');
  await page.getByRole('button', { name: '科學', exact: true }).click();
  const card = page.getByRole('link').filter({ has: page.getByRole('heading', { name: 'Figure Lab', exact: true }) });
  await card.focus();
  const popupPromise = context.waitForEvent('page');
  await page.keyboard.press('Enter');
  const popup = await popupPromise;
  await popup.waitForLoadState();
  await expect(popup).toHaveURL('https://enzyme-workshop-figurelab-groupsync.netlify.app/');
  await expect(page).toHaveURL(/\/index\.html$/);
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

for (const width of [375, 1440]) {
  test(`shared primary button uses the Figma hover layer at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/subscriptions.html');
    const primary = page.locator('#grantBtn');
    const ghost = page.locator('#detailBtn');
    const disabled = page.locator('#deptTrialCard .btn:disabled');

    await expect(primary).toHaveCSS('background-color', 'rgb(11, 92, 160)');
    await expect(primary).toHaveCSS('background-image', 'none');
    await primary.hover();
    await expect(primary).toHaveCSS('background-color', 'rgb(11, 92, 160)');
    await expect(primary).toHaveCSS('background-image', 'linear-gradient(rgba(0, 0, 0, 0.25), rgba(0, 0, 0, 0.25))');
    await ghost.hover();
    await expect(ghost).toHaveCSS('background-image', 'none');
    await disabled.hover();
    await expect(disabled).toHaveCSS('background-image', 'none');
  });
}

test('shared ghost buttons preserve subscription details', async ({ page }) => {
  await page.goto('/subscriptions.html');
  await page.locator('#detailBtn').click();
  await expect(page.locator('#directTrialDetail')).toBeVisible();
});

for (const path of ['/groups.html', '/insights.html', '/group-access-requests.html', '/trial-invites.html']) {
  test(`${path}: class switcher supports keyboard selection and dismissal`, async ({ page }) => {
    if (path === '/trial-invites.html') {
      await page.route('**/feature-flags.js', async route => {
        const response = await route.fetch();
        await route.fulfill({ response, body: (await response.text()).replace('toolTrial: false', 'toolTrial: true') });
      });
    }

    await page.goto(path);
    const trigger = page.locator('#classBtn');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const menu = page.getByRole('group', { name: '選擇班別' });
    const secondClass = menu.getByRole('button', { name: /中一丙班/ });
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(secondClass).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#classLabel')).toHaveText('中一丙班');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(secondClass).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}

test('marketplace primary action uses the Figma button baseline and keeps its action', async ({ page }) => {
  await page.goto('/agents.html');
  await page.locator('.acard').first().click();
  const action = page.locator('#mUse');
  await expect(action).toHaveCSS('background-image', 'none');
  await expect(action).toHaveCSS('background-color', 'rgb(11, 92, 160)');
  await expect(action).toHaveCSS('border-radius', '8px');
  await expect(action).toHaveCSS('height', '36px');
  await action.click();
  await expect(page.locator('#toast')).toContainText('平台開啟');
  await expect(page.locator('#toast')).toBeVisible();
});

test('Ideas Lab material review checks and saves a selected document', async ({ page }) => {
  await page.goto('/materials.html');
  await page.getByRole('button', { name: /上載平台外檔案/ }).click();
  await expect(page.locator('#matName')).toHaveText('中二《背影》閱讀理解工作紙.docx');
  await expect(page.locator('#checkBtn')).toHaveCSS('height', '36px');
  await expect(page.locator('#checkBtn')).toHaveCSS('border-radius', '8px');
  await page.getByRole('button', { name: /開始檢查/ }).click();
  await expect(page.locator('#reportStep')).toBeVisible();
  await page.getByRole('button', { name: '只要驗證報告' }).click();
  const link = page.getByRole('link', { name: '📚 前往教材庫查看 →' });
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/material-library\.html/);
  await expect(page.locator('#tbody')).toContainText('中二《背影》閱讀理解工作紙.docx · 驗證報告');
});

test('Ideas Lab material composition filters sources and saves its basket', async ({ page }) => {
  await page.goto('/materials.html?p=p2');
  await expect(page.locator('#p2')).toBeVisible();
  await page.getByRole('button', { name: '🏫 教育城資源' }).click();
  await expect(page.locator('#resList')).not.toContainText('《背影》課文分析框架');
  await page.locator('.res').filter({ hasText: '散文閱讀理解題庫' }).getByRole('button', { name: '＋加入' }).click();
  await expect(page.locator('#bCount')).toHaveText('1');
  await page.getByRole('button', { name: '組合成工作紙 →' }).click();
  await expect(page.getByRole('link', { name: '📚 前往教材庫查看 →' })).toBeVisible();
});

test('Ideas Lab cross-subject workflow generates and saves a review invitation', async ({ page }) => {
  await page.goto('/materials.html?p=p3');
  await page.getByRole('button', { name: '🔢 數學' }).click();
  await expect(page.locator('#xsTheme')).toHaveValue('詩詞中的數 — 對仗、格律與數列規律');
  await page.getByRole('button', { name: '✨ 生成大綱' }).click();
  await expect(page.locator('#xsOutline')).toBeVisible();
  await page.getByRole('button', { name: '邀請科學科同事共同審訂 →' }).click();
  await expect(page.getByRole('link', { name: '📚 前往教材庫查看 →' })).toBeVisible();
});

test('Ideas Lab learning records update group and class results', async ({ page }) => {
  await page.goto('/insights.html');
  await page.getByRole('button', { name: '支援組', exact: true }).click();
  await expect(page.locator('#tblTitle')).toContainText('支援組');
  await expect(page.locator('#tbody')).toContainText('樣本太少');
  await page.locator('#classBtn').click();
  await page.getByRole('button', { name: /中一丙班/ }).click();
  await expect(page.locator('#tblTitle')).toContainText('全班');
  await expect(page.locator('#tbody')).toContainText('尚未累積足夠樣本');
  await expect(page.locator('#impactCard')).toBeHidden();
});

for (const path of ['/materials.html', '/materials.html?p=p2', '/materials.html?p=p3', '/insights.html']) {
  test(`${path}: content fits responsive viewport widths`, async ({ page }) => {
    await page.goto(path);
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 812 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
  });
}

test('learning-records table can be scrolled with the keyboard on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 812 });
  await page.goto('/insights.html');
  const table = page.getByRole('region', { name: '能力總覽' });
  await table.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => table.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
});

for (const [path, name, pane] of [
  ['/group-access-requests.html', '我的請求與狀態', 'mine'],
  ['/subscriptions.html', '供應商方案名額', 'plans'],
  ['/eddata-console.html', '稽核記錄', 'audit'],
  ['/records-console.html', '稽核記錄', 'audit']
]) {
  test(`${path}: shared line tabs keep their page-specific content`, async ({ page }) => {
    if (path === '/records-console.html') {
      await page.route('**/feature-flags.js', async route => {
        const response = await route.fetch();
        await route.fulfill({ response, body: (await response.text()).replace('recordsApproval: false', 'recordsApproval: true') });
      });
    }
    await page.goto(path);
    const tab = page.getByRole('button', { name: new RegExp(name) });
    await tab.click();
    await expect(tab).toHaveClass(/active/);
    await expect(page.locator(`.tab-pane[data-pane="${pane}"]`)).toBeVisible();
    await expect(tab).toHaveCSS('font-size', '14px');
  });
}
