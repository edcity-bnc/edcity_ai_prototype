const { test, expect } = require('@playwright/test');

test('chat home keeps suggestions above a fixed composer', async ({ page }) => {
  for (const width of [320, 375, 768, 1280]) {
    await page.setViewportSize({ width, height: 600 });
    await page.goto('/index.html');
    await expect(page.locator('#hero .s-card')).toHaveCount(6);
    await expect(page.locator('.home-section')).toHaveCount(0);
    const composer = page.locator('.composer');
    await expect(composer).toBeVisible();
    const before = await composer.boundingBox();
    const scrollWidths = await page.locator('#chatScroll').evaluate(el => [el.scrollWidth, el.clientWidth]);
    expect(scrollWidths[0]).toBeLessThanOrEqual(scrollWidths[1]);
    await page.locator('#chatScroll').evaluate(el => { el.scrollTop = el.scrollHeight; });
    const after = await composer.boundingBox();
    expect(after.y).toBeCloseTo(before.y, 0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test('sending a home question opens chat and a new conversation restores the home', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/index.html');
  await page.getByRole('textbox', { name: '輸入訊息' }).fill('幫我準備課堂活動');
  await page.getByRole('button', { name: '送出', exact: true }).click();
  await expect(page.locator('#thread')).toContainText('幫我準備課堂活動');
  await expect(page.locator('#hero')).toBeHidden();
  await expect(page.locator('.composer')).toBeVisible();
  await page.getByRole('button', { name: '更多操作' }).click();
  await page.getByRole('button', { name: '新對話' }).click();
  await expect(page.locator('#hero')).toBeVisible();
  await expect(page.locator('.composer')).toBeVisible();
  await expect(page.locator('#thread')).toBeEmpty();
});

test('mobile suggestion cards can be reached and activated with a keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/index.html');
  const suggestion = page.getByRole('button', { name: /為中一學生製作《木蘭詩》/ });
  await suggestion.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('textbox', { name: '輸入訊息' })).toHaveValue(/《木蘭詩》/);
  await expect(page.getByRole('textbox', { name: '輸入訊息' })).toBeFocused();
});

test('teacher navigation omits the subject switcher and prioritizes mobile destinations', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('.ps-subject-desktop, .ps-subject-mobile')).toHaveCount(0);
  for (const width of [320, 375, 768]) {
    await page.setViewportSize({ width, height: 812 });
    const bar = page.getByRole('navigation', { name: '流動版導覽' });
    expect(await bar.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual([
      'index.html', 'poc-hub.html', 'toolbox.html', 'agents.html'
    ]);
    await expect(bar.getByRole('link', { name: '科目 AI 助理' })).toBeVisible();
    for (const label of await bar.locator('.ps-link-label').all()) {
      expect(await label.evaluate(element => element.scrollWidth)).toBeLessThanOrEqual(await label.evaluate(element => element.clientWidth));
    }
    await bar.getByRole('button', { name: '更多' }).click();
    const menu = page.getByRole('navigation', { name: '其他導覽' });
    for (const name of ['EdHub', '校本教材庫', '教材檢視', '學習紀錄庫']) {
      await expect(menu.getByRole('link', { name, exact: true })).toBeVisible();
    }
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.keyboard.press('Escape');
  }
  await page.getByRole('navigation', { name: '流動版導覽' }).getByRole('link', { name: '科目 AI 助理' }).click();
  await expect(page.getByRole('navigation', { name: '流動版導覽' }).getByRole('link', { name: '科目 AI 助理' })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('button', { name: '更多' }).click();
  await page.getByRole('navigation', { name: '其他導覽' }).getByRole('link', { name: '校本教材庫' }).click();
  await expect(page.getByRole('button', { name: '更多' })).toHaveClass(/active/);
});

test('chat home and subject assistants are separate, reachable destinations', async ({ page }) => {
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('textbox', { name: '輸入訊息' })).toBeVisible();
    const navigation = width === 375
      ? page.getByRole('navigation', { name: '流動版導覽' })
      : page.locator('.ps-nav');
    await navigation.getByRole('link', { name: '科目 AI 助理' }).click();
    await expect(page).toHaveURL(/\/poc-hub\.html$/);
    await expect(page.getByRole('heading', { name: '科目 AI 助理', exact: true })).toBeVisible();
    await expect(page.locator('.poc-card')).toHaveCount(3);
    await expect(page.locator('.poc-card').getByText('科目助理連結尚未提供')).toHaveCount(3);
    await expect(page.getByRole('button', { name: /進入 EdCity.ai/ })).toHaveCount(0);
    if (width === 375) {
      await page.getByRole('navigation', { name: '流動版導覽' }).getByRole('link', { name: 'EdCity.ai' }).click();
    } else {
      await page.locator('.ps-nav').getByRole('link', { name: 'EdCity.ai', exact: true }).click();
    }
    await expect(page.getByRole('textbox', { name: '輸入訊息' })).toBeVisible();
  }
});

test('legacy chat URL opens the chat home and toolbox has its own URL', async ({ page }) => {
  await page.goto('/chat.html?source=legacy#section');
  await expect(page).toHaveURL(/\/index\.html\?source=legacy#section$/);
  await expect(page.getByRole('textbox', { name: '輸入訊息' })).toBeVisible();
  await page.locator('.ps-nav').getByRole('link', { name: '教學工具箱' }).click();
  await expect(page).toHaveURL(/\/toolbox\.html$/);
  await expect(page.getByRole('heading', { name: '教學工具箱', exact: true })).toBeVisible();
});

test('assistant directory is available in desktop and mobile navigation', async ({ page }) => {
  await page.goto('/index.html');
  const homeIcon = await page.locator('.ps-nav a[href="index.html"] .ps-ic').boundingBox();
  const homeProfile = await page.locator('.ps-avatar').boundingBox();
  await page.locator('.ps-nav').getByRole('link', { name: '科目 AI 助理' }).click();
  await expect(page.locator('.ps-nav').getByRole('link', { name: '科目 AI 助理' })).toHaveAttribute('aria-current', 'page');
  const directoryIcon = await page.locator('.ps-nav a[href="index.html"] .ps-ic').boundingBox();
  const directoryProfile = await page.locator('.ps-avatar').boundingBox();
  expect(directoryIcon.y).toBeCloseTo(homeIcon.y, 0);
  expect(directoryProfile.y).toBeCloseTo(homeProfile.y, 0);
  await page.setViewportSize({ width: 375, height: 900 });
  await expect(page.getByRole('navigation', { name: '流動版導覽' }).getByRole('link', { name: '科目 AI 助理' })).toHaveAttribute('aria-current', 'page');
});

test('configured POC links carry their subject into the destination', async ({ page }) => {
  await page.route('**/subject-context.js', async route => {
    const response = await route.fetch();
    const source = (await response.text()).replace("name:'英文', en:'ENGLISH', accent:'var(--ec-blue)', tile:'🔤', url:null", "name:'英文', en:'ENGLISH', accent:'var(--ec-blue)', tile:'🔤', url:'tool-form.html'");
    await route.fulfill({ response, body: source });
  });
  await page.goto('/poc-hub.html');
  await page.getByRole('link', { name: '前往英文科助理' }).click();
  await expect(page).toHaveURL(/\/tool-form\.html$/);
  expect(await page.evaluate(() => sessionStorage.getItem('edcity.subject'))).toBe('english');
});

for (const path of ['/toolbox.html', '/index.html', '/agents.html', '/material-library.html', '/trial-invites.html', '/materials.html', '/insights.html']) {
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

for (const [path, name] of [['/materials.html', '教材檢視'], ['/insights.html', '學習紀錄庫']]) {
  test(`${path}: Ideas Lab navigation works on desktop and mobile`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('.ps-nav').getByRole('link', { name })).toHaveAttribute('aria-current', 'page');
    await page.getByRole('button', { name: '收合側邊欄' }).click();
    await expect(page.locator('.ps-sidebar')).toHaveCSS('width', '48px');
    await page.setViewportSize({ width: 375, height: 812 });
    const more = page.getByRole('button', { name: '更多' });
    await more.click();
    const menu = page.getByRole('navigation', { name: '其他導覽' });
    await expect(menu.getByRole('link', { name })).toHaveAttribute('aria-current', 'page');
    await menu.getByRole('button', { name: '用量與代幣' }).click();
    await expect(page.getByRole('dialog', { name: '用量與代幣' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(more).toBeFocused();
  });
}

for (const path of ['/groups.html', '/group-access-requests.html', '/marking.html', '/tool-form.html']) {
  test(`${path}: teacher shell retains navigation and usage on mobile`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('.ps-sidebar')).toBeVisible();
    await page.getByRole('button', { name: '收合側邊欄' }).click();
    await expect(page.locator('.ps-sidebar')).toHaveCSS('width', '48px');
    await page.setViewportSize({ width: 375, height: 812 });
    const more = page.getByRole('button', { name: '更多' });
    await more.click();
    const menu = page.getByRole('navigation', { name: '其他導覽' });
    await expect(menu.getByRole('link', { name: '學習紀錄庫' })).toBeVisible();
    await menu.getByRole('button', { name: '用量與代幣' }).click();
    await expect(page.getByRole('dialog', { name: '用量與代幣' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(more).toBeFocused();
  });
}

test('tool form retains its toolbox navigation context', async ({ page }) => {
  await page.goto('/tool-form.html');
  await expect(page.locator('.ps-nav').getByRole('link', { name: '教學工具箱' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('link', { name: '← 返回工具庫' })).toHaveAttribute('href', 'toolbox.html');
});

test('returning from a tool restores the toolbox filters', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/toolbox.html');
  await page.getByRole('button', { name: '中文', exact: true }).click();
  await page.getByRole('button', { name: '中學', exact: true }).click();
  await page.getByRole('button', { name: '課堂準備', exact: true }).click();
  await page.getByRole('textbox', { name: '搜尋工具' }).fill('教案');
  await page.getByRole('button', { name: '教案生成器', exact: true }).click();
  await expect(page).toHaveURL(/\/tool-form\.html\?/);
  await page.getByRole('link', { name: '← 返回工具庫' }).click();
  await expect(page.getByRole('button', { name: '中文', exact: true })).toHaveClass(/on/);
  await expect(page.getByRole('button', { name: '中學', exact: true })).toHaveClass(/on/);
  await expect(page.getByRole('button', { name: '課堂準備', exact: true })).toHaveClass(/on/);
  await expect(page.getByRole('textbox', { name: '搜尋工具' })).toHaveValue('教案');
  await expect(page.getByRole('button', { name: '教案生成器', exact: true })).toBeVisible();
});

test('tool form balance opens usage by keyboard and restores focus', async ({ page }) => {
  await page.goto('/tool-form.html');
  const balance = page.getByRole('button', { name: /學習代幣餘額/ });
  await expect(balance).toBeEnabled();
  await balance.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: '用量與代幣' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(balance).toBeFocused();
});

test('tool form balance is disabled if the usage dialog fails to load', async ({ page }) => {
  await page.route('**/usage-modal.js', route => route.abort());
  await page.goto('/tool-form.html');
  await expect(page.getByRole('button', { name: /學習代幣餘額/ })).toBeDisabled();
});

test('teacher shell reflects navigation and feature flags', async ({ page }) => {
  await page.goto('/toolbox.html');
  await expect(page.locator('.ps-nav a[href="toolbox.html"]')).toHaveClass(/active/);
  await expect(page.locator('.ps-nav a[href="trial-invites.html"]')).toBeHidden();
  await expect(page.getByRole('button', { name: '示範導覽' })).toHaveCount(0);
  await page.locator('.ps-nav a[href="index.html"]').click();
  await expect(page).toHaveURL(/\/index\.html$/);
  await expect(page.locator('.ps-nav a[href="index.html"]')).toHaveClass(/active/);
});

test('school admin can return to the teacher workspace', async ({ page }) => {
  await page.goto('/roster.html');
  await page.getByRole('link', { name: '← 返回 EdCity.ai' }).click();
  await expect(page).toHaveURL(/\/index\.html$/);
});

for (const path of ['/subscriptions.html', '/usage-report.html', '/eddata-console.html', '/roster.html']) {
  test(`${path}: mobile header aligns system and user details`, async ({ page }) => {
    await page.goto(path);
    for (const width of [320, 375, 600]) {
      await page.setViewportSize({ width, height: 900 });
      const positions = await page.locator('.topbar').evaluate(header => {
        const logo = header.querySelector('img').getBoundingClientRect();
        const system = header.querySelector('.sys').getBoundingClientRect();
        const user = header.querySelector('.who').getBoundingClientRect();
        const avatar = header.querySelector('.avatar').getBoundingClientRect();
        const userText = header.querySelector('.who > span:not(.avatar)').getBoundingClientRect();
        return { logo, system, user, avatar, userText };
      });
      expect(Math.abs(positions.logo.left - positions.system.left)).toBeLessThan(1);
      expect(Math.abs(positions.logo.left - positions.user.left)).toBeLessThan(1);
      expect(positions.system.top).toBeGreaterThanOrEqual(positions.logo.bottom);
      expect(positions.user.top).toBeGreaterThanOrEqual(positions.system.bottom);
      expect(positions.avatar.right).toBeLessThanOrEqual(positions.userText.left);
    }
    for (const width of [601, 700, 760]) {
      await page.setViewportSize({ width, height: 900 });
      const positions = await page.locator('.topbar').evaluate(header => ({
        logo: header.querySelector('img').getBoundingClientRect(),
        system: header.querySelector('.sys').getBoundingClientRect(),
        user: header.querySelector('.who').getBoundingClientRect()
      }));
      expect(positions.system.top).toBeGreaterThanOrEqual(Math.max(positions.logo.bottom, positions.user.bottom));
      expect(positions.logo.right).toBeLessThanOrEqual(positions.user.left);
    }
  });

  test(`${path}: school admin navigation and content fit mobile widths`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto(path);
    const menu = page.locator('.admin-mobile-nav');
    await menu.locator('summary').focus();
    await page.keyboard.press('Enter');
    const nav = menu.getByRole('navigation', { name: '學校行政導覽' });
    await expect(nav.getByRole('link').first()).toBeVisible();
    await expect(nav.getByRole('link', { name: /返回 EdCity/ })).toBeVisible();
    const sidebar = page.locator('body > .sys-sidebar, body > .ps-admin-sidebar');
    expect(await nav.locator('a').evaluateAll(links => links.map(link => link.getAttribute('href'))))
      .toEqual(await sidebar.locator('nav a, .sys-sidebar-foot a, .ps-admin-foot a')
        .evaluateAll(links => links.map(link => link.getAttribute('href'))));
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const tabs = page.locator('[data-tab]:visible');
      const count = await tabs.count();
      for (let i = 0; i < Math.max(count, 1); i++) {
        if (count) await tabs.nth(i).click();
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      }
      if (width > 900) {
        await expect(menu).toBeHidden();
        await expect(sidebar).toBeVisible();
      }
    }
  });
}

test('roster directory cards and comparison tables remain usable on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/roster.html');
  const teachers = page.getByRole('region', { name: '教師名冊清單' });
  const teacher = teachers.locator('tbody tr').first();
  expect((await teacher.locator('td').first().boundingBox()).width).toBeGreaterThanOrEqual(200);
  await expect(teacher.locator('.status-pick')).toBeVisible();
  await teacher.locator('.status-pick').selectOption('leave');
  await expect(teachers.locator('.status-confirm-row')).toBeVisible();
  await teachers.locator('.status-confirm-row').getByRole('button', { name: '取消' }).click();
  await expect(teachers.locator('.status-confirm-row')).toHaveCount(0);
  await page.getByRole('button', { name: /任教編配/ }).click();
  const assignments = page.getByRole('region', { name: '任教編配清單' });
  await assignments.getByRole('button', { name: '重新編配' }).first().click();
  await expect(assignments.locator('.transfer-row select')).toBeVisible();
  await assignments.locator('.transfer-row').getByRole('button', { name: '取消' }).click();
  await expect(assignments.locator('.transfer-row')).toHaveCount(0);
  await page.getByRole('button', { name: /學生編班/ }).click();
  const students = page.getByRole('region', { name: '學生編班清單' });
  await expect(page.getByText('左右滑動以查看完整資料').first()).toBeVisible();
  const student = students.locator('tbody tr[data-class]').first();
  const name = student.locator('td').nth(1);
  const before = await name.boundingBox();
  await students.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => students.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  expect(Math.abs((await name.boundingBox()).x - before.x)).toBeLessThanOrEqual(3);
  await student.locator('input.row-check').check();
  await expect(student.locator('input.row-check')).toBeChecked();
  await page.getByRole('button', { name: /角色與權限/ }).click();
  const roles = page.getByRole('region', { name: '角色與權限清單' });
  const roleRow = roles.locator('tbody tr').first();
  const roleName = roleRow.locator('td').nth(1);
  const roleBefore = await roleName.boundingBox();
  await roles.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => roles.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  expect(Math.abs((await roleName.boundingBox()).x - roleBefore.x)).toBeLessThanOrEqual(3);
  await page.getByRole('button', { name: /批量編班/ }).click();
  await page.getByRole('button', { name: '載入示範資料' }).click();
  await page.getByRole('button', { name: '解析並預覽' }).click();
  const preview = page.getByRole('region', { name: '批量編班預覽' });
  await expect(preview).toBeVisible();
  await preview.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => preview.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('usage, subscriptions, and vendor accounts show readable mobile cards', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  for (const [url, tab, row] of [
    ['/usage-report.html', null, '#detailTbody tr'],
    ['/subscriptions.html', '現有訂閱', '[data-pane="existing"] tbody tr'],
    ['/vendor-data-console.html', '已建立的帳戶', '#acctTbody tr'],
  ]) {
    await page.goto(url);
    if (tab) await page.getByRole('button', { name: tab }).click();
    const cells = page.locator(row).first().locator('td');
    expect((await cells.first().boundingBox()).width, url).toBeGreaterThanOrEqual(200);
    await expect(cells.nth(1).locator('.mobile-cell-label')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), url).toBeLessThanOrEqual(320);
  }
});

test('journey and ecosystem documents keep navigation and comparison tables usable on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  for (const url of [
    '/EdCity_Ecosystem_Maps.html',
    '/EdCity_Ecosystem_EnablementLayer.html',
    '/EdCity_Ecosystem_TeacherFirst.html',
    '/EdCity_Journeys_TeacherFirst.html',
    '/EdCity_Journeys_EnablementLayer.html',
    '/EdCity_Journeys_Value_Map.html',
  ]) {
    await page.goto(url);
    for (const width of [320, 375]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth), url).toBeLessThanOrEqual(width);
    }
    const table = page.getByRole('region', { name: 'Scrollable table' }).first();
    await expect(table).toBeVisible();
    await table.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => table.evaluate(el => el.scrollLeft), { message: url }).toBeGreaterThan(0);
    for (const button of await page.locator('nav button[data-panel]').all()) {
      await button.click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), url).toBeLessThanOrEqual(375);
    }
  }
});

test('taxonomy rows keep their labels on mobile when enabled', async ({ page }) => {
  await page.route('**/feature-flags.js', async route => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace('contentModeration: false', 'contentModeration: true') });
  });
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/tags.html');
  const row = page.locator('table tbody tr').first();
  expect((await row.locator('td').first().boundingBox()).width).toBeGreaterThanOrEqual(200);
  await expect(row.getByText('官方課程框架對應')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

  test('card actions align right and stack primary-first at narrow widths', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/subscriptions.html');
    const card = page.locator('#directTrialCard');
    const primary = card.getByRole('button', { name: '批出（限 2 人）' });
    const secondary = card.getByRole('button', { name: '詳情' });
    const primaryWide = await primary.boundingBox();
    const secondaryWide = await secondary.boundingBox();
    const cardWide = await card.boundingBox();
    expect(primaryWide.x).toBeGreaterThan(secondaryWide.x);
    expect(Math.abs(primaryWide.y - secondaryWide.y)).toBeLessThan(2);
    expect(cardWide.x + cardWide.width - (primaryWide.x + primaryWide.width)).toBeLessThanOrEqual(24);

    await page.setViewportSize({ width: 320, height: 900 });
    const primaryNarrow = await primary.boundingBox();
    const secondaryNarrow = await secondary.boundingBox();
    const actionsNarrow = await primary.locator('..').boundingBox();
    expect(primaryNarrow.y + primaryNarrow.height).toBeLessThanOrEqual(secondaryNarrow.y);
    expect(Math.abs(primaryNarrow.width - actionsNarrow.width)).toBeLessThan(2);
    expect(Math.abs(secondaryNarrow.width - actionsNarrow.width)).toBeLessThan(2);
    await secondary.click();
    await expect(page.locator('#directTrialDetail')).toBeVisible();
  });

  test('approval cards use primary-first full-width actions and full-width tier choices on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto('/eddata-console.html');
    const request = page.locator('.req:has(.tier-pick)').first();
    const primary = request.locator('.btns .act:not(.deny)');
    const secondary = request.locator('.btns .deny');
    const choices = request.locator('.tier-pick');
    const area = await choices.boundingBox();
    for (const choice of await choices.locator('.tpick').all()) {
      expect(Math.abs((await choice.boundingBox()).width - area.width)).toBeLessThan(2);
    }
    const first = await primary.boundingBox();
    const second = await secondary.boundingBox();
    const group = await primary.locator('..').boundingBox();
    expect(first.y + first.height).toBeLessThanOrEqual(second.y);
    expect(Math.abs(first.width - group.width)).toBeLessThan(2);
    await choices.locator('.tpick').first().click();
    await expect(choices.locator('.tpick').first()).toHaveClass(/on/);
  });

test('card actions remain consistent across other workflows and feature flags', async ({ page }) => {
  await page.route('**/feature-flags.js', async route => {
    const response = await route.fetch();
    const body = (await response.text())
      .replace('toolTrial: false', 'toolTrial: true')
      .replace('recordsApproval: false', 'recordsApproval: true')
      .replace('contentModeration: false', 'contentModeration: true');
    await route.fulfill({ response, body });
  });
  await page.setViewportSize({ width: 320, height: 900 });
  for (const [url, selector] of [
    ['/edata-console.html', '.req .card-actions'],
    ['/records-console.html', '.req .card-actions'],
    ['/dept-trial-evaluations.html', '.trial .card-actions'],
    ['/trial-invites.html', '#waitingList .card-actions'],
    ['/vetting.html', '.vendor-card .card-actions'],
    ['/vendor-portal.html', '.card .card-actions'],
    ['/tags.html', '.item .card-actions'],
    ['/group-access-requests.html', '.scope-card .card-actions'],
  ]) {
    await page.goto(url);
    const actions = page.locator(selector).first();
    const primary = actions.locator('button').first();
    const secondary = actions.locator('button').nth(1);
    await expect(primary, url).toBeVisible();
    await expect(secondary, url).toBeVisible();
    const first = await primary.boundingBox();
    const second = await secondary.boundingBox();
    const availableWidth = await actions.evaluate(el => {
      const style = getComputedStyle(el);
      return el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    });
    expect(first.y + first.height, url).toBeLessThanOrEqual(second.y + 1);
    expect(Math.abs(first.width - availableWidth), url).toBeLessThan(2);
    expect(Math.abs(second.width - availableWidth), url).toBeLessThan(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), url).toBeLessThanOrEqual(320);
  }
});

test('parent discussion card keeps primary first and actions working on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/student.html');
  await page.getByRole('button', { name: '家長視角' }).click();
  const topic = page.locator('.q').first();
  const primary = topic.getByRole('button', { name: '試過了' });
  const secondary = topic.getByRole('button', { name: '換一題' });
  expect((await primary.boundingBox()).y).toBeLessThan((await secondary.boundingBox()).y);
  await primary.click();
  await expect(primary).toBeDisabled();
  await secondary.click();
  await expect(primary).toBeEnabled();
});

test('vendor access and material checking actions align and fill on mobile', async ({ page }) => {
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/vendor-portal.html');
    await page.getByRole('button', { name: '已獲學校批出的資料存取' }).click();
    const link = page.getByRole('link', { name: /前往資料存取控制台/ });
    const card = page.locator('[data-pane="access"] .card');
    const linkBox = await link.boundingBox();
    const cardBox = await card.boundingBox();
    if (width === 320) expect(linkBox.width).toBeGreaterThan(cardBox.width - 50);
    expect(cardBox.x + cardBox.width - linkBox.x - linkBox.width).toBeLessThanOrEqual(24);

    await page.goto('/materials.html');
    await page.locator('#modePlat').click();
    const check = page.locator('#checkBtn');
    const step = page.locator('#fileStep');
    const checkBox = await check.boundingBox();
    const stepBox = await step.boundingBox();
    if (width === 320) expect(checkBox.width).toBeCloseTo(stepBox.width, 0);
    expect(stepBox.x + stepBox.width - checkBox.x - checkBox.width).toBeLessThan(2);
  }
});

test('teaching impact recommends marking more work before other actions', async ({ page }) => {
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/insights.html');
    const card = page.locator('#impactCard');
    await expect(card).toContainText('建議下一步');
    await expect(card).toContainText('已完成的課業');
    const marking = card.getByRole('link', { name: /用 AI 批改更多課業/ });
    const materials = card.getByRole('link', { name: /再生成分層教材/ });
    const groups = card.getByRole('link', { name: /調整教學分組/ });
    await expect(marking).toHaveAttribute('href', 'marking.html');
    await expect(marking).toHaveCSS('background-color', 'rgb(11, 92, 160)');
    const [primary, secondary, third] = await Promise.all([marking.boundingBox(), materials.boundingBox(), groups.boundingBox()]);
    if (width === 320) {
      expect(primary.y + primary.height).toBeLessThanOrEqual(secondary.y);
    } else {
      expect(primary.x).toBeGreaterThan(secondary.x);
      expect(primary.x).toBeGreaterThan(third.x);
    }
  }
});

test('bulk import and teaching suggestions keep usable actions on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/roster.html');
  await page.getByRole('button', { name: /批量編班/ }).click();
  const parse = page.getByRole('button', { name: '解析並預覽' });
  const sample = page.getByRole('button', { name: '載入示範資料' });
  const actions = page.locator('.bulk-actions');
  expect((await parse.boundingBox()).y).toBeLessThan((await sample.boundingBox()).y);
  expect((await parse.boundingBox()).width).toBeCloseTo((await actions.boundingBox()).width, 0);
  await expect(parse).toHaveCSS('background-color', 'rgb(11, 92, 160)');
  await sample.click();
  await parse.click();
  await expect(page.getByRole('region', { name: '批量編班預覽' })).toBeVisible();

  await page.goto('/insights.html');
  const suggestions = page.locator('#impactCard .link-row');
  for (const link of await suggestions.locator('a').all()) {
    expect((await link.boundingBox()).width).toBeCloseTo((await suggestions.boundingBox()).width, 0);
  }
});

test('lesson plan generator uses matching options, sample output and shared action styles', async ({ page }) => {
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/tool-form.html?n=教案生成器&d=生成教案');
    await expect(page.getByRole('heading', { name: '教案生成器' })).toBeVisible();
    await expect(page.getByText('教學活動偏好')).toBeVisible();
    await expect(page.getByRole('button', { name: '小組討論' })).toBeVisible();
    await expect(page.getByText('題型偏好')).toBeHidden();
    await expect(page.locator('.cost-badge')).toHaveCSS('background-image', 'none');
    await page.locator('#brief').fill('中二《背影》');
    await page.getByRole('button', { name: '生成（5 代幣）' }).click();
    await expect(page.locator('#lessonSample')).toBeVisible();
    await expect(page.locator('#lessonSample')).toContainText('學習目標');
    await expect(page.locator('#worksheetSample')).toBeHidden();
    const primary = page.getByRole('button', { name: '審訂草稿' });
    await expect(primary).toHaveCSS('background-color', 'rgb(11, 92, 160)');
    await expect(primary).toHaveCSS('border-radius', '8px');
    await expect(page.getByRole('button', { name: '儲存', exact: true })).toHaveCSS('border-radius', '8px');
  }
  await page.goto('/tool-form.html?n=工作紙生成器');
  await expect(page.getByText('題型偏好')).toBeVisible();
  await expect(page.getByRole('button', { name: '短答題' })).toBeVisible();
  await page.locator('#brief').fill('閱讀理解');
  await page.getByRole('button', { name: '生成（5 代幣）' }).click();
  await expect(page.locator('#worksheetSample')).toBeVisible();
  await expect(page.locator('#worksheetSample')).toContainText('工作紙');
});

test('library, generator and marketplace use consistent primary actions', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/material-library.html');
  const upload = page.getByRole('button', { name: '上載教材' });
  expect((await upload.boundingBox()).width).toBeCloseTo((await page.locator('.hero .page-head').boundingBox()).width, 0);
  await upload.click();
  await expect(page.locator('#upPanel')).toBeVisible();

  await page.goto('/tool-form.html');
  const generate = page.locator('#genBtn');
  await expect(generate).toHaveCSS('background-image', 'none');
  await expect(generate).toHaveCSS('background-color', 'rgb(11, 92, 160)');
  expect((await generate.boundingBox()).y).toBeGreaterThan((await page.locator('.hitl').boundingBox()).y);
  await page.locator('#brief').fill('閱讀理解');
  await generate.click();
  await expect(page.locator('#output')).toBeVisible();

  await page.goto('/agents.html');
  await page.locator('#vendorGrid .acard').first().click();
  const dialog = page.locator('#overlay');
  const primary = dialog.locator('#mUse');
  const secondary = dialog.getByRole('button', { name: '預覽' });
  expect((await primary.boundingBox()).y).toBeLessThan((await secondary.boundingBox()).y);
  expect((await primary.boundingBox()).width).toBeCloseTo((await secondary.boundingBox()).width, 0);
  await page.setViewportSize({ width: 1440, height: 900 });
  expect((await primary.boundingBox()).x).toBeGreaterThan((await secondary.boundingBox()).x);
});
for (const path of ['/agents.html', '/material-library.html', '/trial-invites.html']) {
  test(`${path}: shared sidebar selects the current page`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator(`.ps-nav a[href="${path.slice(1)}"]`)).toHaveClass(/active/);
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
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole('button', { name: '更多' }).click();
  await expect(page.getByRole('navigation', { name: '其他導覽' }).getByRole('link', { name: '試用邀請' })).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.locator('#classBtn').click();
  await page.locator('.class-opt').filter({ hasText: '中一丙班' }).click();
  await expect(page.locator('#classLabel')).toHaveText('中一丙班');
});

test('mobile teacher pages show a separated EdCity home link above their heading', async ({ page }) => {
  const paths = [
    '/toolbox.html', '/poc-hub.html', '/agents.html', '/material-library.html',
    '/trial-invites.html', '/materials.html', '/insights.html', '/groups.html',
    '/group-access-requests.html', '/marking.html', '/tool-form.html'
  ];
  await page.route('**/feature-flags.js', async route => {
    const response = await route.fetch();
    const source = await response.text();
    await route.fulfill({ response, body: source.replace('toolTrial: false', 'toolTrial: true') });
  });
  await page.setViewportSize({ width: 375, height: 900 });
  for (const path of paths) {
    await page.goto(path);
    const brand = page.locator('.ps-mobile-brand');
    await expect(brand, path).toBeVisible();
    await expect(brand, path).toHaveAttribute('href', 'index.html');
    const brandBox = await brand.boundingBox();
    const headingBox = await page.locator('main h1').first().boundingBox();
    expect(headingBox.y - (brandBox.y + brandBox.height), path).toBeGreaterThanOrEqual(16);
    const colour = await page.locator('main h1').first().evaluate(element => getComputedStyle(element).color);
    await expect(brand.locator('span'), path).toHaveCSS('background-color', colour);
  }
  await page.locator('.ps-mobile-brand').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/index\.html$/);
  await expect(page.locator('.ps-mobile-brand')).toHaveCount(0);
  await page.goto('/toolbox.html');
  for (const width of [320, 900]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.locator('.ps-mobile-brand')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(page.locator('.ps-mobile-brand')).toBeHidden();
  await page.goto('/roster.html');
  await page.setViewportSize({ width: 375, height: 900 });
  await expect(page.locator('.ps-mobile-brand')).toHaveCount(0);
});

test('teacher sidebar collapses without losing navigation or profile', async ({ page }) => {
  await page.goto('/toolbox.html');
  const sidebar = page.locator('.ps-sidebar');
  await expect(sidebar).toHaveCSS('width', '240px');
  await page.getByRole('button', { name: '收合側邊欄' }).click();
  await expect(sidebar).toHaveCSS('width', '48px');
  await expect(sidebar.getByRole('link', { name: '教學工具箱' })).toBeVisible();
  await sidebar.locator('.ps-user').click();
  await expect(page.getByRole('dialog', { name: '用量與代幣' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: '展開側邊欄' }).click();
  await expect(sidebar).toHaveCSS('width', '240px');
});

test('teacher sidebar remembers its state when navigating and reloading', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/toolbox.html');
  await page.getByRole('button', { name: '收合側邊欄' }).click();
  await page.locator('.ps-sidebar').getByRole('link', { name: '教材檢視' }).click();
  await expect(page).toHaveURL(/\/materials\.html$/);
  await expect(page.locator('.ps-sidebar')).toHaveCSS('width', '48px');
  await expect(page.getByRole('button', { name: '展開側邊欄' })).toHaveAttribute('aria-expanded', 'false');
  await page.reload();
  await expect(page.locator('.ps-sidebar')).toHaveCSS('width', '48px');
  await page.getByRole('button', { name: '展開側邊欄' }).click();
  await page.reload();
  await expect(page.locator('.ps-sidebar')).toHaveCSS('width', '240px');
});

test('collapsed sidebar shows destination labels on hover and keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/toolbox.html');
  const sidebar = page.locator('.ps-sidebar');
  await sidebar.locator('.ps-collapse').click();
  const link = sidebar.getByRole('link', { name: '教材檢視' });
  const tooltip = sidebar.locator('.ps-nav-tooltip');
  await link.hover();
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toHaveText('教材檢視');
  const linkBox = await link.boundingBox();
  const tooltipBox = await tooltip.boundingBox();
  expect(tooltipBox.x).toBeGreaterThanOrEqual(linkBox.x + linkBox.width);
  await tooltip.hover();
  await expect(tooltip).toBeVisible();
  await page.mouse.move(500, 10);
  await expect(tooltip).toBeHidden();
  await link.focus();
  await expect(tooltip).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(tooltip).toBeHidden();
});

test('sidebar logo returns to the home page in expanded and collapsed states', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const collapsed of [false, true]) {
    await page.goto('/toolbox.html');
    if (collapsed) await page.getByRole('button', { name: '收合側邊欄' }).click();
    const logo = page.getByRole('link', { name: '返回 EdCity.ai 首頁' });
    await expect(logo).toBeVisible();
    await expect(logo).toHaveAttribute('href', 'index.html');
    if (collapsed) {
      await logo.focus();
      await page.keyboard.press('Enter');
    } else {
      await logo.click();
    }
    await expect(page).toHaveURL(/\/index\.html$/);
  }
});

test('sidebar toggle uses a panel icon that reflects its open state', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/toolbox.html');
  const toggle = page.locator('.ps-collapse');
  const pane = toggle.locator('.ps-sidebar-pane');
  await expect(toggle).toHaveAttribute('aria-label', '收合側邊欄');
  await expect(toggle.locator('svg')).toHaveAttribute('aria-hidden', 'true');
  await expect(pane).toHaveCSS('fill', 'rgb(51, 65, 85)');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-label', '展開側邊欄');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(pane).toHaveCSS('fill', 'none');
  await toggle.click();
  await expect(pane).toHaveCSS('fill', 'rgb(51, 65, 85)');
});

test('sidebar toggle stays in the same position while collapsing and expanding', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/toolbox.html');
  const toggle = page.locator('.ps-collapse');
  await expect(toggle).toHaveAttribute('aria-label', '收合側邊欄');
  const expanded = await toggle.boundingBox();
  expect(expanded.y).toBeLessThan(48);
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-label', '展開側邊欄');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  const collapsed = await toggle.boundingBox();
  expect(collapsed.x).toBeCloseTo(expanded.x, 1);
  expect(collapsed.y).toBeCloseTo(expanded.y, 1);
  await page.mouse.click(expanded.x + expanded.width / 2, expanded.y + expanded.height / 2);
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.ps-sidebar')).toHaveCSS('width', '240px');
  await toggle.focus();
  await page.keyboard.press('Space');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();
});

for (const height of [600, 900]) {
  test(`sidebar items stay in place when toggled at ${height}px height`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height });
    await page.goto('/toolbox.html');
    const sidebar = page.locator('.ps-sidebar');
    const icons = sidebar.locator('.ps-nav a:visible .ps-ic');
    const items = [...await icons.all(), sidebar.locator('.ps-avatar')];
    const expanded = await Promise.all(items.map(item => item.boundingBox()));
    await sidebar.locator('.ps-collapse').click();
    const collapsed = await Promise.all(items.map(item => item.boundingBox()));
    for (let i = 0; i < items.length; i++) {
      expect(collapsed[i].x).toBeCloseTo(expanded[i].x, 0);
      expect(collapsed[i].y).toBeCloseTo(expanded[i].y, 0);
    }
    await sidebar.locator('.ps-collapse').click();
    const restored = await Promise.all(items.map(item => item.boundingBox()));
    for (let i = 0; i < items.length; i++) {
      expect(restored[i].x).toBeCloseTo(expanded[i].x, 0);
      expect(restored[i].y).toBeCloseTo(expanded[i].y, 0);
    }
  });
}

test('collapsed sidebar controls and logo fit without horizontal scrolling or clipping', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/toolbox.html');
  const sidebar = page.locator('.ps-sidebar');
  await sidebar.locator('.ps-collapse').click();
  const bounds = await sidebar.boundingBox();
  const items = sidebar.locator('.ps-collapse, .ps-logo-image, .ps-nav a:visible .ps-ic, .ps-avatar');
  for (const item of await items.all()) {
    const box = await item.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(bounds.x + 4);
    expect(box.x + box.width).toBeLessThanOrEqual(bounds.x + bounds.width - 4);
  }
  const nav = sidebar.locator('.ps-nav');
  expect(await nav.evaluate(element => element.scrollWidth)).toBe(await nav.evaluate(element => element.clientWidth));
});

test('mobile navigation keeps remaining links and profile available', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/toolbox.html');
  const mobile = page.getByRole('navigation', { name: '流動版導覽' });
  await expect(mobile.getByRole('link')).toHaveCount(4);
  await expect(mobile.getByRole('link', { name: '教學工具箱' })).toHaveAttribute('aria-current', 'page');
  const more = mobile.getByRole('button', { name: '更多' });
  await more.click();
  await expect(more).toHaveAttribute('aria-expanded', 'true');
  const menu = page.getByRole('navigation', { name: '其他導覽' });
  await expect(menu.getByRole('link', { name: '校本教材庫' })).toBeVisible();
  await expect(menu.getByRole('link', { name: '教材檢視' })).toBeVisible();
  await expect(menu.getByRole('link', { name: '學習紀錄庫' })).toBeVisible();
  await expect(menu.getByRole('link', { name: '試用邀請', includeHidden: true })).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(more).toBeFocused();
  await expect(menu).toBeHidden();
  await more.click();
  await menu.getByRole('button', { name: '用量與代幣' }).click();
  await expect(page.getByRole('dialog', { name: '用量與代幣' })).toBeVisible();
});

test('EdMarket and EdHub navigation replaces the source selector', async ({ page }) => {
  await page.goto('/toolbox.html');
  const sidebar = page.locator('.ps-sidebar');
  await sidebar.getByRole('link', { name: 'EdHub', exact: true }).click();
  await expect(page).toHaveURL(/\/agents\.html#edhub$/);
  await expect(page.locator('#hubSect')).toBeVisible();
  await expect(page.locator('#vendorSect')).toBeHidden();
  await expect(sidebar.getByRole('link', { name: 'EdHub', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { name: 'EdHub', level: 1 })).toBeVisible();
  await expect(page.getByRole('tablist', { name: '來源' })).toHaveCount(0);

  await sidebar.getByRole('link', { name: 'EdMarket 應用程式' }).click();
  await expect(page.locator('#vendorSect')).toBeVisible();
  await expect(sidebar.getByRole('link', { name: 'EdMarket 應用程式' })).toHaveAttribute('aria-current', 'page');
  await page.goBack();
  await expect(page.locator('#hubSect')).toBeVisible();
  await expect(sidebar.getByRole('link', { name: 'EdHub', exact: true })).toHaveAttribute('aria-current', 'page');
  await page.reload();
  await expect(page.locator('#hubSect')).toBeVisible();

  await page.setViewportSize({ width: 375, height: 812 });
  const bar = page.getByRole('navigation', { name: '流動版導覽' });
  const more = bar.getByRole('button', { name: '更多' });
  await expect(more).toHaveClass(/active/);
  await more.click();
  await expect(page.getByRole('navigation', { name: '其他導覽' }).getByRole('link', { name: 'EdHub', exact: true })).toHaveAttribute('aria-current', 'page');
  await page.goto('/index.html');
  await page.getByRole('navigation', { name: '流動版導覽' }).getByRole('button', { name: '更多' }).click();
  await page.getByRole('navigation', { name: '其他導覽' }).getByRole('link', { name: 'EdHub', exact: true }).click();
  await expect(page.locator('#hubSect')).toBeVisible();
  await bar.getByRole('link', { name: 'EdMarket 應用程式' }).click();
  await more.click();
  await page.getByRole('navigation', { name: '其他導覽' }).getByRole('link', { name: 'EdHub', exact: true }).click();
  await expect(page.locator('#hubSect')).toBeVisible();
  await expect(page.getByRole('navigation', { name: '其他導覽' })).toBeHidden();
});

test('mobile navigation leaves the chat composer accessible without walkthrough controls', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/index.html');
  const bar = page.getByRole('navigation', { name: '流動版導覽' });
  await expect(page.getByRole('button', { name: '示範導覽' })).toHaveCount(0);
  const barBounds = await bar.boundingBox();
  const composer = page.locator('.main textarea').first();
  const composerBounds = await composer.boundingBox();
  expect(composerBounds.y + composerBounds.height).toBeLessThanOrEqual(barBounds.y);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(812);
  await composer.fill('測試');
});

for (const path of ['/roster.html', '/edata-console.html']) {
  test(`${path}: walkthrough navigation is hidden`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('button', { name: '示範導覽' })).toHaveCount(0);
  });
}

test('walkthrough navigation remains available when explicitly enabled', async ({ page }) => {
  await page.route('**/feature-flags.js', async route => {
    const response = await route.fetch();
    const source = (await response.text()).replace('demoNav: false', 'demoNav: true');
    await route.fulfill({ response, body: source });
  });
  await page.goto('/toolbox.html');
  await page.getByRole('button', { name: '示範導覽' }).click();
  await expect(page.locator('.dn-panel a[href="roster.html"]')).toBeVisible();
});

test('teacher-facing chat avoids prototype commentary when it cannot answer', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('.ps-logo')).not.toContainText('POC');
  await page.getByRole('textbox', { name: '輸入訊息' }).fill('請幫我準備課堂活動');
  await page.getByRole('button', { name: '送出' }).click();
  await expect(page.getByText('暫時未能回應你的要求，請稍後再試。')).toBeVisible();
});

test('mobile worksheet uses the available height and remains accessible', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/index.html');
  await page.locator('.s-card').filter({ hasText: '為中一學生製作《木蘭詩》閱讀理解工作紙' }).click();
  await page.getByRole('button', { name: '送出' }).click();
  const worksheet = page.locator('#wsPanel');
  await expect(worksheet).toHaveClass(/open/);
  expect((await worksheet.boundingBox()).y).toBe(0);
  await page.getByRole('button', { name: '關閉工作紙' }).click();
  await expect(worksheet).not.toHaveClass(/open/);
  await expect(page.getByRole('textbox', { name: '輸入訊息' })).toBeVisible();
});

test('mobile chat composer keeps actions reachable and menus usable', async ({ page }) => {
  for (const width of [320, 375, 430]) {
    await page.setViewportSize({ width, height: 812 });
    await page.goto('/index.html');
    const composer = page.locator('.composer');
    const input = page.locator('#input');
    const send = page.getByRole('button', { name: '送出', exact: true });
    const voice = page.getByRole('button', { name: '語音輸入' });
    const options = ['更多操作', '工具', '語言模型', '知識庫來源'];
    const bounds = await composer.boundingBox();
    const inputBounds = await input.boundingBox();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    for (const button of [send, voice, ...options.map(name => page.getByRole('button', { name, exact: true }))]) {
      const box = await button.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(bounds.x);
      expect(box.x + box.width).toBeLessThanOrEqual(bounds.x + bounds.width + 1);
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    expect(Math.abs((await send.boundingBox()).y - inputBounds.y)).toBeLessThan(4);
    for (const name of options) {
      const button = page.getByRole('button', { name, exact: true });
      await button.click();
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      const menu = page.locator('.composer .menu.show');
      const box = await menu.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      expect(box.y).toBeGreaterThanOrEqual(0);
      await page.keyboard.press('Escape');
      await expect(button).toBeFocused();
    }
    await page.getByRole('button', { name: '工具', exact: true }).click();
    const tool = page.locator('#menuTools').getByRole('button', { name: /生成教材.*工作紙/ });
    await tool.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#toolPills')).toContainText('生成教材');
    await expect(tool).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Escape');
    await input.fill('這是一段較長的手機訊息，測試輸入欄在內容換行時能夠展開，讓老師能看見自己正在編寫的內容。');
    await expect.poll(() => input.evaluate(el => el.clientHeight)).toBeGreaterThan(44);
    await input.fill('測試手機訊息');
    await send.click();
    await expect(page.locator('#thread')).toContainText('測試手機訊息');
  }
  await page.setViewportSize({ width: 1024, height: 812 });
  await page.goto('/index.html');
  await page.getByRole('button', { name: '語言模型', exact: true }).click();
  const model = page.getByRole('button', { name: /快速模型.*回應快速/ });
  await model.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#modelLabel')).toHaveText('快速模型');
  await expect(page.getByRole('button', { name: '語言模型', exact: true })).toBeFocused();
});

test('mobile composer keeps voice and send actions together beside the input', async ({ page }) => {
  for (const width of [320, 375, 500, 600]) {
    await page.setViewportSize({ width, height: 812 });
    await page.goto('/index.html');
    const input = await page.locator('#input').boundingBox();
    const voice = await page.getByRole('button', { name: '語音輸入' }).boundingBox();
    const send = await page.getByRole('button', { name: '送出', exact: true }).boundingBox();
    expect(voice.x - (input.x + input.width)).toBeGreaterThanOrEqual(7);
    expect(send.x - (voice.x + voice.width)).toBeCloseTo(8, 0);
    expect(send.y).toBeCloseTo(voice.y, 0);
  }
});

test('composer actions remain inside the chat when a worksheet narrows it', async ({ page }) => {
  await page.setViewportSize({ width: 1101, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/index.html');
  await page.locator('.s-card').filter({ hasText: '為中一學生製作《木蘭詩》閱讀理解工作紙' }).click();
  await page.getByRole('button', { name: '送出', exact: true }).click();
  await expect(page.locator('.ws-panel')).toHaveClass(/open/);
  for (const width of [1101, 1200]) {
    await page.setViewportSize({ width, height: 900 });
    const composer = await page.locator('.composer').boundingBox();
    const buttons = page.locator('.composer .bar button');
    for (const button of await buttons.all()) {
      const box = await button.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(composer.x);
      expect(box.x + box.width).toBeLessThanOrEqual(composer.x + composer.width);
    }
    const voice = await page.getByRole('button', { name: '語音輸入' }).boundingBox();
    const send = await page.getByRole('button', { name: '送出', exact: true }).boundingBox();
    expect(send.x - (voice.x + voice.width)).toBeCloseTo(8, 0);
    expect(send.y + send.height / 2).toBeCloseTo(voice.y + voice.height / 2, 0);
  }
});

test('chat tool recommendations give content space and place actions below', async ({ page }) => {
  async function checkCards() {
    const cards = page.locator('.msg.ai .tool-card');
    await expect(cards).toHaveCount(2);
    for (const card of await cards.all()) {
      const box = await card.boundingBox();
      const body = await card.locator('.tc-body').boundingBox();
      const button = await card.locator('.tc-go').boundingBox();
      expect(body.width).toBeGreaterThanOrEqual(box.width - 30);
      expect(button.y).toBeGreaterThanOrEqual(body.y + body.height);
      expect(box.x + box.width - (button.x + button.width)).toBeCloseTo(15, 0);
      for (const chip of await card.locator('.fitchip').all()) {
        const chipBox = await chip.boundingBox();
        expect(chipBox.x + chipBox.width).toBeLessThanOrEqual(body.x + body.width + 1);
      }
    }
  }
  for (const width of [320, 375, 600, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/index.html');
    await page.locator('.s-card').filter({ hasText: '寫作回饋工具' }).click();
    await checkCards();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1101, height: 900 });
  await page.locator('#input').fill('為中一年級學生製作一份促進了解《木蘭詩》的工作紙');
  await page.getByRole('button', { name: '送出', exact: true }).click();
  await expect(page.locator('.ws-panel')).toHaveClass(/open/);
  await checkCards();
});

test('chat role selector keeps each version and its status readable on mobile', async ({ page }) => {
  await page.goto('/index.html');
  const selector = page.getByRole('group', { name: '使用版本' });
  const teacher = selector.locator('[aria-current="true"]');
  const student = selector.getByRole('button', { name: /學生版.*即將推出/ });
  const parent = selector.getByRole('button', { name: /家長版.*即將推出/ });
  await expect(student).toBeDisabled();
  await expect(parent).toBeDisabled();

  for (const width of [320, 375, 430, 600]) {
    await page.setViewportSize({ width, height: 812 });
    await expect(teacher.getByText('目前使用')).toBeVisible();
    const sizes = await selector.evaluate(el => ({
      width: el.clientWidth,
      scrollWidth: el.scrollWidth,
      items: [...el.children].map(item => {
        const bounds = item.getBoundingClientRect();
        const name = item.querySelector('.role-name').getBoundingClientRect();
        return {
          width: bounds.width,
          height: bounds.height,
          nameFits: name.left >= bounds.left && name.right <= bounds.right
        };
      })
    }));
    expect(sizes.scrollWidth).toBeLessThanOrEqual(sizes.width);
    for (const item of sizes.items) {
      expect(item.width).toBeGreaterThanOrEqual(44);
      expect(item.height).toBeGreaterThanOrEqual(44);
      expect(item.nameFits).toBe(true);
    }
  }
  await page.setViewportSize({ width: 1024, height: 812 });
  await expect(selector).toHaveCSS('display', 'inline-flex');
});

test('a failed shell utility load is reported', async ({ page }) => {
  await page.route('**/usage-modal.js', route => route.abort());
  const messages = [];
  page.on('console', message => {
    if (message.type() === 'error') messages.push(message.text());
  });
  await page.goto('/toolbox.html');
  await expect.poll(() => messages.join('\n')).toContain('Unable to load usage-modal.js');
  await expect(page.locator('.ps-user')).toBeDisabled();
});

test('usage top-up controls stack when their available width is narrow', async ({ page }) => {
  for (const width of [320, 600, 700, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/toolbox.html');
    if (width <= 900) {
      await page.getByRole('button', { name: '更多' }).click();
      await page.getByRole('navigation', { name: '其他導覽' }).getByRole('button', { name: '用量與代幣' }).click();
    } else {
      await page.locator('.ps-user').click();
    }
    const dialog = page.getByRole('dialog', { name: '用量與代幣' });
    const cards = dialog.locator('.um-card');
    const narrow = width !== 1280;
    for (const card of await cards.all()) {
      const description = await card.locator('.t').boundingBox();
      const control = await card.locator(':scope > :not(.t)').boundingBox();
      if (narrow) {
        expect(control.y).toBeGreaterThanOrEqual(description.y + description.height);
      } else {
        expect(control.x).toBeGreaterThanOrEqual(description.x + description.width);
      }
    }
    if (narrow) {
      const input = await dialog.getByRole('textbox', { name: '兌換碼' }).boundingBox();
      const redeem = await dialog.getByRole('button', { name: '兌換', exact: true }).boundingBox();
      expect(redeem.y).toBeGreaterThanOrEqual(input.y + input.height);
      const body = await dialog.locator('.um-body').evaluate(el => ({ width: el.clientWidth, scrollWidth: el.scrollWidth }));
      expect(body.scrollWidth).toBeLessThanOrEqual(body.width);
    }
  }
});

for (const width of [320, 375]) {
  test(`usage dialog fits and remains usable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto('/toolbox.html');
    const more = page.getByRole('button', { name: '更多' });
    await more.click();
    await page.getByRole('navigation', { name: '其他導覽' }).getByRole('button', { name: '用量與代幣' }).click();
    const dialog = page.getByRole('dialog', { name: '用量與代幣' });
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await expect(dialog.getByRole('button', { name: '關閉' })).toBeFocused();
    const navLayout = await dialog.locator('.um-nav').evaluate(nav => {
      const bounds = nav.getBoundingClientRect();
      const close = nav.parentElement.querySelector('.um-close').getBoundingClientRect();
      return [...nav.querySelectorAll('button')].map(button => {
        const rect = button.getBoundingClientRect();
        return button.scrollWidth <= button.clientWidth && rect.left >= bounds.left && rect.right <= bounds.right &&
          (rect.right <= close.left || rect.left >= close.right || rect.bottom <= close.top || rect.top >= close.bottom);
      });
    });
    expect(navLayout.every(Boolean)).toBe(true);
    const dimensions = await dialog.locator('.um-body').evaluate(el => ({
      width: el.clientWidth, scrollWidth: el.scrollWidth
    }));
    expect(dimensions.width).toBeGreaterThanOrEqual(width - 48);
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width);
    const automatic = dialog.getByRole('switch', { name: '自動增配' });
    await automatic.focus();
    await page.keyboard.press('Space');
    await expect(automatic).toHaveAttribute('aria-checked', 'true');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(more).toBeFocused();
  });
}

test('marketplace dialog blocks mobile navigation and restores focus', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/agents.html');
  const card = page.locator('.acard').first();
  const name = await card.getAttribute('aria-label');
  await card.click();
  const dialog = page.getByRole('dialog', { name });
  await expect(dialog).toHaveAttribute('aria-modal', 'true');
  await expect(dialog.getByRole('button', { name: '關閉' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: '預覽' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: '關閉' })).toBeFocused();
  const nav = page.getByRole('navigation', { name: '流動版導覽' });
  const covered = await nav.evaluate(el => {
    const rect = el.getBoundingClientRect();
    return !el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
  });
  expect(covered).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(card).toBeFocused();
});

test('chat tool preview blocks the mobile navigation', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/index.html');
  await page.locator('.s-card').filter({ hasText: '寫作回饋工具' }).click();
  await page.getByRole('button', { name: '開啟 →' }).click();
  await expect(page.locator('#toolOverlay')).toBeVisible();
  const primary = page.locator('#tmUse');
  const secondary = page.locator('.tool-modal .tm-actions .secondary');
  expect((await primary.boundingBox()).y).toBeLessThan((await secondary.boundingBox()).y);
  expect((await primary.boundingBox()).width).toBeCloseTo((await secondary.boundingBox()).width, 0);
  await expect(primary).toHaveCSS('background-color', 'rgb(11, 92, 160)');
  const nav = page.getByRole('navigation', { name: '流動版導覽' });
  const covered = await nav.evaluate(el => {
    const rect = el.getBoundingClientRect();
    return !el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
  });
  expect(covered).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.locator('#toolOverlay')).toBeHidden();
});

test('chat tool dialog traps focus, announces its title and restores the opener', async ({ page }) => {
  await page.goto('/index.html');
  await page.locator('.s-card').filter({ hasText: '寫作回饋工具' }).click();
  const opener = page.getByRole('button', { name: '開啟 →' });
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'AI 中文作文批改' });
  await expect(dialog).toHaveAttribute('aria-modal', 'true');
  await expect(dialog.locator('.fitchip').first()).toHaveCSS('display', 'inline-flex');
  await expect(dialog.locator('.fitchip svg').first()).toHaveCSS('width', '12px');
  await expect(dialog.getByRole('button', { name: '關閉', exact: true }).first()).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: '關閉', exact: true }).last()).toBeFocused();
  await dialog.getByRole('button', { name: '↗ 前往使用' }).click();
  await expect(dialog.locator('#toast')).toContainText('平台開啟');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('student assignment dialog restores focus and keeps the practice workflow', async ({ page }) => {
  await page.goto('/student.html');
  const opener = page.locator('.rec[data-src] .go');
  await opener.click();
  const dialog = page.getByRole('dialog', { name: '《背影》字詞重溫小測' });
  await expect(dialog).toHaveAttribute('aria-modal', 'true');
  await expect(dialog.getByRole('button', { name: '關閉' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: '取消' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
  await opener.click();
  await dialog.getByRole('button', { name: /前往使用/ }).click();
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(opener).toContainText('完成');
});

for (const path of ['/toolbox.html', '/groups.html']) {
  test(`${path}: usage actions still work from the sidebar`, async ({ page }) => {
    await page.goto(path);
    await page.locator('.ps-user').click();
    const dialog = page.getByRole('dialog', { name: '用量與代幣' });
    await dialog.getByRole('textbox', { name: '兌換碼' }).fill('EDCITY-2026');
    await dialog.getByRole('button', { name: '兌換' }).click();
    await expect(dialog.locator('#umTokens')).toHaveText('14,500');
    await expect(dialog.locator('#umToast')).toContainText('兌換成功');
    await dialog.getByRole('button', { name: '送出申請' }).click();
    await expect(dialog.locator('#umReqBtn')).toBeDisabled();
    await expect(dialog.locator('#umToast')).toContainText('增配申請已送交');
    await dialog.getByRole('button', { name: '關閉' }).click();
    await expect(dialog).toBeHidden();
  });
}
