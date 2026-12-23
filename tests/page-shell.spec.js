const { test, expect } = require('@playwright/test');

for (const path of ['/index.html', '/chat.html', '/agents.html', '/material-library.html', '/trial-invites.html', '/materials.html', '/insights.html']) {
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
  await expect(page.getByRole('link', { name: '← 返回工具庫' })).toHaveAttribute('href', 'index.html');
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

test('school admin tables remain keyboard-scrollable on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/subscriptions.html');
  await page.getByRole('button', { name: '現有訂閱' }).click();
  const subscriptions = page.getByRole('region', { name: '現有訂閱清單' });
  await subscriptions.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => subscriptions.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

  await page.goto('/roster.html');
  const teachers = page.getByRole('region', { name: '教師名冊清單' });
  await teachers.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => teachers.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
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

test('teacher sidebar collapses without losing navigation or profile', async ({ page }) => {
  await page.goto('/index.html');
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

test('mobile navigation keeps remaining links and profile available', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/index.html');
  const mobile = page.getByRole('navigation', { name: '流動版導覽' });
  await expect(mobile.getByRole('link')).toHaveCount(4);
  await expect(mobile.getByRole('link', { name: '教學工具箱' })).toHaveAttribute('aria-current', 'page');
  const more = mobile.getByRole('button', { name: '更多' });
  await more.click();
  await expect(more).toHaveAttribute('aria-expanded', 'true');
  const menu = page.getByRole('navigation', { name: '其他導覽' });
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

test('EdHub navigation opens its existing view and tracks source changes', async ({ page }) => {
  await page.goto('/index.html');
  const sidebar = page.locator('.ps-sidebar');
  await sidebar.getByRole('link', { name: 'EdHub', exact: true }).click();
  await expect(page).toHaveURL(/\/agents\.html#edhub$/);
  await expect(page.locator('#hubSect')).toBeVisible();
  await expect(page.locator('#vendorSect')).toBeHidden();
  await expect(sidebar.getByRole('link', { name: 'EdHub', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { name: 'EdHub', level: 1 })).toBeVisible();

  await page.getByRole('button', { name: '🛍 EdMarket' }).click();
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
  await page.goto('/chat.html');
  await page.getByRole('navigation', { name: '流動版導覽' }).getByRole('button', { name: '更多' }).click();
  await page.getByRole('navigation', { name: '其他導覽' }).getByRole('link', { name: 'EdHub', exact: true }).click();
  await expect(page.locator('#hubSect')).toBeVisible();
});

test('mobile navigation leaves the chat composer and demo navigation accessible', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/chat.html');
  const bar = page.getByRole('navigation', { name: '流動版導覽' });
  const demo = page.getByRole('button', { name: '🧭 示範導覽' });
  await expect(demo).toBeVisible();
  const barBounds = await bar.boundingBox();
  const demoBounds = await demo.boundingBox();
  expect(demoBounds.y + demoBounds.height).toBeLessThanOrEqual(barBounds.y);
  const composer = page.locator('.main textarea').first();
  const composerBounds = await composer.boundingBox();
  expect(demoBounds.y + demoBounds.height).toBeLessThanOrEqual(composerBounds.y);
  await composer.fill('測試');
  await demo.click();
  await expect(page.locator('.dn-panel')).toBeVisible();
});

test('mobile chat composer keeps actions reachable and menus usable', async ({ page }) => {
  for (const width of [320, 375, 430]) {
    await page.setViewportSize({ width, height: 812 });
    await page.goto('/chat.html');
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
    const tool = page.getByRole('button', { name: /生成教材.*工作紙/ });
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
  await page.goto('/chat.html');
  await page.getByRole('button', { name: '語言模型', exact: true }).click();
  const model = page.getByRole('button', { name: /快速模型.*回應快速/ });
  await model.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#modelLabel')).toHaveText('快速模型');
  await expect(page.getByRole('button', { name: '語言模型', exact: true })).toBeFocused();
});

test('chat role selector keeps each version and its status readable on mobile', async ({ page }) => {
  await page.goto('/chat.html');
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
  await page.goto('/index.html');
  await expect.poll(() => messages.join('\n')).toContain('Unable to load usage-modal.js');
  await expect(page.locator('.ps-user')).toBeDisabled();
});

for (const width of [320, 375]) {
  test(`usage dialog fits and remains usable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto('/index.html');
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
  await page.goto('/chat.html');
  await page.locator('.s-card').filter({ hasText: '寫作回饋工具' }).click();
  await page.getByRole('button', { name: '開啟 →' }).click();
  await expect(page.locator('#toolOverlay')).toBeVisible();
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
  await page.goto('/chat.html');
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

for (const path of ['/index.html', '/groups.html']) {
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
