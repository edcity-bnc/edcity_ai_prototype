const { test, expect } = require('@playwright/test');

test('navigation retains icons while other labelled controls remain text-only', async ({ page }) => {
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/agents.html#edhub');
    const school = page.getByRole('button', { name: '校本', exact: true });
    await expect(school).toBeVisible();
    await school.click();
    await expect(school).toHaveClass(/on/);
    if (width === 375) {
      await expect(page.locator('.ps-mobile-bar a .ps-ic').first()).toBeVisible();
      await expect(page.locator('.ps-more-button .ps-ic')).toBeVisible();
      await page.getByRole('button', { name: '更多' }).click();
      await expect(page.locator('.ps-mobile-more a .ps-ic').first()).toBeVisible();
    } else {
      await expect(page.locator('.ps-sidebar .ps-nav a .ps-ic').first()).toBeVisible();
      await page.getByRole('button', { name: '收合側邊欄' }).click();
      await expect(page.locator('.ps-sidebar .ps-nav a .ps-ic').first()).toBeVisible();
    }
  }
  await page.goto('/agents.html');
  await expect(page.getByRole('button', { name: 'AI 教學應用程式' }).locator('svg')).toHaveCount(0);
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto('/material-library.html');
  await expect(page.getByRole('button', { name: '上載教材', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '更多' }).click();
  await page.getByRole('button', { name: '用量與代幣' }).click();
  await expect(page.getByRole('button', { name: '學校方案', exact: true })).toBeVisible();
});

test('composer hides decorative icons without losing icon-only actions or selection indicators', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/index.html');
  await expect(page.locator('#btnTools > .ic')).toBeHidden();
  await expect(page.locator('#btnPlus > .ic')).toBeVisible();
  await page.locator('#btnTools').click();
  await expect(page.locator('#menuTools .m-item > .ic')).toHaveCount(0);
  await page.locator('#btnTools').click();
  await page.locator('#btnModel').click();
  await expect(page.locator('#menuModel .m-item.selected .check svg')).toBeVisible();
  await page.locator('#btnModel').click();
  await page.locator('.composer').evaluate(element => { element.style.width = '500px'; });
  await expect(page.locator('#btnTools > .ic')).toBeVisible();
  await page.setViewportSize({ width: 375, height: 900 });
  await expect(page.locator('#btnTools > .ic')).toBeHidden();
  await expect(page.locator('#btnPlus > .ic')).toBeHidden();
  await expect(page.getByRole('button', { name: '送出' })).toBeVisible();
});

test('search clear controls restore results and return focus across pages', async ({ page }) => {
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [path, name, results] of [
      ['/toolbox.html', '搜尋工具', '#grid'],
      ['/agents.html', '搜尋教學應用程式與助手', '#vendorGrid'],
      ['/material-library.html', '搜尋教材', '#tbody'],
      ['/groups.html', '搜尋姓名或班號', '#board'],
      ['/roster.html', '搜尋教師姓名、編號或科組', '#teacherTbody']
    ]) {
      await page.goto(path);
      const input = page.getByRole('textbox', { name, exact: true }).first();
      const clear = input.locator('xpath=..').getByRole('button', { name: '清除搜尋' });
      const baseline = await page.locator(results).innerText();
      await expect(clear, path).toBeHidden();
      await input.fill('不存在的搜尋字詞');
      await expect(clear, path).toBeVisible();
      const box = await clear.boundingBox();
      expect(box.width, path).toBeGreaterThanOrEqual(44);
      expect(box.height, path).toBeGreaterThanOrEqual(44);
      expect(box.x + box.width, path).toBeLessThanOrEqual(width);
      await expect(page.locator(results), path).not.toHaveText(baseline);
      await clear.focus();
      await page.keyboard.press('Enter');
      await expect(input, path).toHaveValue('');
      await expect(input, path).toBeFocused();
      await expect(clear, path).toBeHidden();
      await expect(page.locator(results), path).toHaveText(baseline, { useInnerText: true });
    }
  }
});

test('prefilled toolbox searches and other roster tabs can be cleared', async ({ page }) => {
  await page.goto('/toolbox.html?q=不存在的搜尋字詞');
  const search = page.getByRole('textbox', { name: '搜尋工具' });
  const clear = page.getByRole('button', { name: '清除搜尋' });
  await expect(search).toHaveValue('不存在的搜尋字詞');
  await expect(clear).toBeVisible();
  await clear.click();
  await expect(search).toHaveValue('');
  await expect(page.locator('#grid')).not.toBeEmpty();

  await page.goto('/roster.html');
  for (const [tab, inputId, results] of [
    ['students', '#studentSearch', '#studentTbody'],
    ['roles', '#roleSearch', '#roleTbody']
  ]) {
    await page.locator(`[data-tab="${tab}"]`).click();
    const input = page.locator(inputId);
    const baseline = await page.locator(results).innerText();
    await input.fill('不存在的搜尋字詞');
    await expect(page.locator(results)).not.toHaveText(baseline);
    await input.locator('xpath=..').getByRole('button', { name: '清除搜尋' }).click();
    await expect(input).toHaveValue('');
    await expect(input).toBeFocused();
    await expect(page.locator(results)).toHaveText(baseline, { useInnerText: true });
  }
});

test('list search fields share a usable appearance and accessible names', async ({ page }) => {
  for (const width of [320, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [path, name] of [
      ['/toolbox.html', '搜尋工具'],
      ['/agents.html', '搜尋教學應用程式與助手'],
      ['/material-library.html', '搜尋教材'],
      ['/groups.html', '搜尋姓名或班號'],
      ['/roster.html', '搜尋教師姓名、編號或科組']
    ]) {
      await page.goto(path);
      const input = page.getByRole('textbox', { name, exact: true }).first();
      await expect(input, path).toBeVisible();
      const field = input.locator('xpath=ancestor-or-self::*[contains(concat(" ", normalize-space(@class), " "), " list-search ")][1]');
      await expect(field, path).toHaveCSS('border-radius', '9999px');
      expect((await field.boundingBox()).height, path).toBeGreaterThanOrEqual(44);
      await input.focus();
      await expect(field, path).toHaveCSS('outline-style', 'solid');
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: path }).toBeLessThanOrEqual(width);
    }
  }
});

test('catalogue searches use consistent icons and comfortable responsive widths', async ({ page }) => {
  for (const width of [1024, 1440, 320, 768]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [path, name, row] of [
      ['/toolbox.html', '搜尋工具', '.controls'],
      ['/agents.html', '搜尋教學應用程式與助手', '.filterbar'],
      ['/material-library.html', '搜尋教材', '.toolbar']
    ]) {
      await page.goto(path);
      const input = page.getByRole('textbox', { name, exact: true });
      const field = input.locator('xpath=..');
      const ratio = (await field.boundingBox()).width / (await page.locator(row).boundingBox()).width;
      if (width > 900) {
        expect(ratio, path).toBeGreaterThanOrEqual(0.65);
        expect(ratio, path).toBeLessThanOrEqual(0.70);
      } else {
        expect(ratio, path).toBeGreaterThanOrEqual(0.98);
      }
      await expect(field.locator('svg[aria-hidden="true"]'), path).toHaveCount(1);
      await expect(input, path).not.toHaveAttribute('placeholder', /🔍/);
    }
  }
});

test('roster searches use the shared search icon', async ({ page }) => {
  await page.goto('/roster.html');
  for (const tab of ['teachers', 'students', 'roles']) {
    await page.locator(`[data-tab="${tab}"]`).click();
    const input = page.locator(`[data-pane="${tab}"] input[aria-label*="搜尋"]`);
    await expect(input.locator('xpath=..').locator('svg[aria-hidden="true"]')).toHaveCount(1);
    await expect(input).not.toHaveAttribute('placeholder', /🔍/);
  }
});

test('library search has consistent spacing above source filters', async ({ page }) => {
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/material-library.html');
    const search = await page.getByLabel('搜尋教材').locator('xpath=..').boundingBox();
    const firstFilter = width <= 700
      ? page.locator('.toolbar > .row-label')
      : page.locator('.toolbar > .pill-sm').first();
    const filter = await firstFilter.boundingBox();
    expect(filter.y - (search.y + search.height)).toBeCloseTo(24, 0);
  }
});

test('library search precedes its source filters and keeps status cards', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto('/material-library.html');
  const search = await page.getByLabel('搜尋教材').boundingBox();
  const source = await page.getByLabel('來源', { exact: true }).boundingBox();
  expect(search.y + search.height).toBeLessThanOrEqual(source.y);
  await expect(page.locator('#statRow button')).toHaveCount(3);
  await page.getByLabel('來源', { exact: true }).selectOption('p2');
  const selected = page.getByRole('button', { name: '移除來源篩選：組合教材' });
  await expect(selected).toHaveCSS('background-color', 'rgb(15, 53, 92)');
  await selected.click();
  await expect(page.getByLabel('來源', { exact: true })).toBeFocused();
});

test('material composition keeps its source filter visible and removable on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/materials.html?p=p2');
  const source = page.getByLabel('材料來源', { exact: true });
  await source.selectOption('ec');
  await expect(page.locator('#resList')).toContainText('散文閱讀理解題庫');
  await expect(page.locator('#resList')).not.toContainText('《背影》課文分析框架');
  const result = page.locator('#resList .res').first();
  expect((await result.locator('b').boundingBox()).width).toBeGreaterThanOrEqual(140);
  expect((await result.getByRole('button', { name: '＋加入' }).boundingBox()).height).toBeGreaterThanOrEqual(44);
  const clear = page.getByRole('button', { name: '移除材料來源篩選：教育城資源' });
  await expect(clear).toBeVisible();
  await page.setViewportSize({ width: 1024, height: 900 });
  await expect(page.getByRole('button', { name: '教育城資源' })).toHaveClass(/on/);
  await page.setViewportSize({ width: 320, height: 900 });
  await clear.click();
  await expect(source).toHaveValue('all');
  await expect(source).toBeFocused();
  await expect(page.locator('#resList')).toContainText('《背影》課文分析框架');
});

test('cross-class picker keeps group selection and search usable on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.route('**/feature-flags.js', async route => {
    const response = await route.fetch();
    const script = await response.text();
    await route.fulfill({ response, body: script.replace('studyGroups: false', 'studyGroups: true') });
  });
  await page.goto('/groups.html');
  const picker = page.locator('.sg-pick-col').first();
  const group = picker.locator('.sg-pick-gchip').nth(1);
  expect((await group.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await group.click();
  await expect(group).toHaveAttribute('aria-pressed', 'true');
  const search = picker.getByRole('textbox');
  await expect(search).toHaveCSS('border-radius', '9999px');
  await search.fill('不存在的姓名');
  await expect(picker.locator('.sg-pick-list')).toContainText('沒有符合的學生');
  const clear = picker.getByRole('button', { name: /清除.*搜尋/ });
  await expect(clear).toBeVisible();
  await clear.click();
  await expect(search).toHaveValue('');
  await expect(search).toBeFocused();
  await expect(group).toHaveAttribute('aria-pressed', 'true');
  await expect(picker.locator('.sg-pick-opt').first()).toBeVisible();
});

test('teacher pages share responsive content gutters without covering the mobile navigation', async ({ page }) => {
  for (const path of [
    '/toolbox.html', '/agents.html', '/material-library.html', '/trial-invites.html',
    '/materials.html', '/insights.html', '/groups.html', '/group-access-requests.html',
    '/marking.html', '/tool-form.html'
  ]) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(path);
    await expect(page.locator('main.main'), path).toHaveCSS('padding-left', '32px');
    await expect(page.locator('main.main'), path).toHaveCSS('padding-right', '32px');

    await page.setViewportSize({ width: 375, height: 900 });
    await expect(page.locator('main.main'), path).toHaveCSS('padding-left', '16px');
    await expect(page.locator('main.main'), path).toHaveCSS('padding-right', '16px');
    expect(await page.locator('main.main').evaluate(el => parseFloat(getComputedStyle(el).paddingBottom)), path)
      .toBeGreaterThanOrEqual(80);
  }
});

test('teacher catalogues use consistent card and filter spacing', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/toolbox.html');
  await expect(page.locator('.grid')).toHaveCSS('gap', '16px');
  await expect(page.locator('.card').first()).toHaveCSS('padding-top', '16px');
  await expect(page.locator('.card').first()).toHaveCSS('padding-left', '20px');
  await page.goto('/agents.html');
  await expect(page.locator('#vendorGrid')).toHaveCSS('gap', '16px');
  await expect(page.locator('.acard .body').first()).toHaveCSS('padding', '16px');
  await page.goto('/material-library.html');
  await expect(page.locator('.toolbar')).toHaveCSS('gap', '8px');
  await page.goto('/groups.html');
  await expect(page.locator('.toolbar')).toHaveCSS('gap', '8px');
});

test('chat content and composer share responsive horizontal gutters', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/index.html');
  for (const selector of ['.chat-scroll', '.composer-wrap']) {
    await expect(page.locator(selector)).toHaveCSS('padding-left', '32px');
  }
  await page.setViewportSize({ width: 375, height: 900 });
  for (const selector of ['.chat-scroll', '.composer-wrap']) {
    await expect(page.locator(selector)).toHaveCSS('padding-left', '16px');
  }
});

test('mobile filter labels and wrapped pills stay visually grouped', async ({ page }) => {
  for (const width of [320, 375, 700]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/toolbox.html');
    const subjects = page.locator('.filter-groups .pill-row');
    const subjectLabel = await subjects.locator('.row-label').boundingBox();
    const subjectButtons = await subjects.locator('button').all();
    const subjectBoxes = await Promise.all(subjectButtons.map(button => button.boundingBox()));
    expect(subjectBoxes[0].y - (subjectLabel.y + subjectLabel.height)).toBeGreaterThanOrEqual(0);
    expect(subjectBoxes[0].y - (subjectLabel.y + subjectLabel.height)).toBeLessThanOrEqual(4);
    for (let i = 0; i < subjectBoxes.length; i++) {
      expect(subjectBoxes[i].height).toBeGreaterThanOrEqual(44);
      if (i && subjectBoxes[i].y > subjectBoxes[i - 1].y) {
        expect(subjectBoxes[i].y - (subjectBoxes[i - 1].y + subjectBoxes[i - 1].height)).toBeLessThanOrEqual(4);
      }
    }
    const levelLabel = await page.locator('.level-filter .row-label').boundingBox();
    const lastSubject = subjectBoxes[subjectBoxes.length - 1];
    expect(levelLabel.y - (lastSubject.y + lastSubject.height)).toBeGreaterThanOrEqual(20);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

    await page.goto('/agents.html');
    const group = page.locator('.type-tabs');
    const label = await group.locator('.row-label').boundingBox();
    const buttons = await group.locator('button:visible').all();
    const boxes = await Promise.all(buttons.map(button => button.boundingBox()));
    expect(boxes[0].y - (label.y + label.height)).toBeGreaterThanOrEqual(0);
    expect(boxes[0].y - (label.y + label.height)).toBeLessThanOrEqual(4);
    for (let i = 0; i < boxes.length; i++) {
      expect(boxes[i].height).toBeGreaterThanOrEqual(44);
      if (i && boxes[i].y > boxes[i - 1].y) {
        expect(boxes[i].y - (boxes[i - 1].y + boxes[i - 1].height)).toBeLessThanOrEqual(4);
        expect(boxes[i].x).toBeCloseTo(boxes[0].x, 0);
      }
    }
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

for (const path of ['/toolbox.html', '/agents.html', '/material-library.html']) {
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

test('marking actions use the shared primary button style and remain full-width', async ({ page }) => {
  const buttonStyle = locator => locator.evaluate(element => {
    const style = getComputedStyle(element);
    return ['backgroundColor', 'backgroundImage', 'borderRadius', 'fontSize', 'fontWeight', 'lineHeight']
      .map(property => style[property]);
  });
  await page.goto('/materials.html');
  const sharedStyle = await buttonStyle(page.locator('#checkBtn'));

  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/marking.html');
    for (const name of ['開始評改', '完成並自動入檔']) {
      const button = page.getByRole('button', { name });
      await expect(button).toBeVisible();
      expect(await buttonStyle(button)).toEqual(sharedStyle);
      const sizes = await button.evaluate(element => ({
        button: element.getBoundingClientRect().width,
        parent: element.parentElement.clientWidth
          - parseFloat(getComputedStyle(element.parentElement).paddingLeft)
          - parseFloat(getComputedStyle(element.parentElement).paddingRight)
      }));
      expect(sizes.button).toBeCloseTo(sizes.parent, 0);
      await button.click();
    }
    await expect(page.locator('#progText')).toHaveText('32 / 32');
  }
});

test('marking header keeps space above its divider when the class selector wraps', async ({ page }) => {
  for (const width of [320, 900, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/marking.html');
    const hero = page.locator('.hero');
    const bottom = await hero.evaluate(el => {
      const border = parseFloat(getComputedStyle(el).borderBottomWidth);
      return el.getBoundingClientRect().bottom - border;
    });
    const description = await hero.locator('.sub').boundingBox();
    const selector = await hero.locator('.class-pick').boundingBox();
    const gap = bottom - Math.max(description.y + description.height, selector.y + selector.height);
    expect(gap, `viewport ${width}px`).toBeGreaterThanOrEqual(31);
    expect(gap, `viewport ${width}px`).toBeLessThanOrEqual(33);
  }
});

test('library header keeps its upload action accessible on narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/material-library.html');
  const heading = page.getByRole('heading', { name: '校本教材庫' });
  const upload = page.getByRole('button', { name: '上載教材' });
  const headingBox = await heading.boundingBox();
  const uploadBox = await upload.boundingBox();
  expect(headingBox).not.toBeNull();
  expect(uploadBox).not.toBeNull();
  expect(uploadBox.y).toBeGreaterThan(headingBox.y + headingBox.height);
  expect(uploadBox.x + uploadBox.width).toBeLessThanOrEqual(320);
  await upload.click();
  await expect(page.locator('#upPanel')).toBeVisible();
});

test('library materials and controls remain readable and usable on mobile', async ({ page }) => {
  await page.goto('/material-library.html');
  const region = page.getByRole('region', { name: '教材清單' });
  for (const width of [320, 375, 500, 700]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await expect.poll(() => region.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
    const row = region.locator('tbody tr').first();
    const name = await row.locator('.m-name').boundingBox();
    const usage = await row.locator('.usage').boundingBox();
    const action = await row.getByRole('link', { name: '重新開啟' }).boundingBox();
    expect(name.width).toBeGreaterThanOrEqual(200);
    expect(usage.width).toBeGreaterThanOrEqual(200);
    expect(action.y).toBeGreaterThan(name.y + name.height);
    expect(action.height).toBeGreaterThanOrEqual(44);
    for (const card of await region.locator('tbody tr:not(.empty-row)').all()) {
      const cell = await card.locator('td').last().boundingBox();
      const link = await card.getByRole('link', { name: '重新開啟' }).boundingBox();
      expect(link.x + link.width).toBeCloseTo(cell.x + cell.width, 0);
    }
    for (const label of await page.locator('.stat-label-short').all()) {
      expect(await label.evaluate(el => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return range.getClientRects().length;
      })).toBe(1);
    }
    expect((await page.getByLabel('來源', { exact: true }).boundingBox()).height).toBeGreaterThanOrEqual(44);
    const description = await page.locator('.hero .sub').boundingBox();
    const upload = await page.getByRole('button', { name: '上載教材' }).boundingBox();
    expect(upload.y).toBeGreaterThanOrEqual(description.y + description.height);
  }

  await page.setViewportSize({ width: 320, height: 900 });
  await page.getByLabel('來源', { exact: true }).selectOption('p2');
  await expect(region).toContainText('散文閱讀理解工作紙');
  await expect(region).not.toContainText('支援組工作紙');
  await page.getByRole('button', { name: /正在課室使用中/ }).click();
  await expect(region.locator('tbody tr')).toHaveCount(1);
  await page.locator('#searchBox').fill('不存在');
  await expect(region).toContainText('沒有符合條件的教材');
});

test('mobile source selection stays visible, removable and in sync with desktop', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto('/material-library.html');
  const source = page.getByLabel('來源', { exact: true });
  const clear = page.getByRole('button', { name: '移除來源篩選：組合教材' });
  await source.selectOption('p2');
  await expect(clear).toBeVisible();
  await expect(page.locator('#tbody')).not.toContainText('支援組工作紙');
  await page.setViewportSize({ width: 1024, height: 900 });
  await expect(page.getByRole('button', { name: '組合教材' })).toHaveClass(/on/);
  await page.setViewportSize({ width: 375, height: 900 });
  await clear.click();
  await expect(source).toHaveValue('all');
  await expect(clear).toBeHidden();
  await expect(page.locator('#tbody')).toContainText('支援組工作紙');
});

test('library retains its table layout on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/material-library.html');
  await expect(page.getByRole('columnheader', { name: '教材名稱' })).toBeVisible();
  const row = page.locator('#tbody tr').first();
  const name = await row.locator('.m-name').boundingBox();
  const usage = await row.locator('.usage').boundingBox();
  expect(usage.y).toBeLessThan(name.y + name.height);
});

test('toolbox opens with science resources and omits the SciAi card', async ({ page }) => {
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/toolbox.html');
    await expect(page.getByRole('button', { name: '科學', exact: true })).toHaveClass(/on/);
    await expect(page.locator('#grid .card').first()).toContainText('Figure Lab');
    await expect(page.locator('#grid .card')).toHaveCount(7);
    await expect(page.getByRole('heading', { name: /SciAi/ })).toHaveCount(0);
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'AI 批改' })).toBeVisible();
    await page.getByRole('button', { name: '科學', exact: true }).click();
    await expect(page.getByRole('heading', { name: /SciAi/ })).toHaveCount(0);
  }
});

test('toolbox pills still filter the tools', async ({ page }) => {
  await page.goto('/toolbox.html');
  await page.getByRole('button', { name: '中文', exact: true }).click();
  const assessment = page.getByRole('button', { name: '評估', exact: true });
  await assessment.click();
  await expect(assessment).toHaveClass(/on/);
  await expect(page.getByRole('button', { name: 'AI 批改' })).toBeVisible();
  await expect(page.getByRole('button', { name: '教案生成器' })).toHaveCount(0);
});

test('toolbox mobile category selection is visible, removable and follows availability', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto('/toolbox.html');
  await page.getByRole('button', { name: '中文', exact: true }).click();
  await expect(page.getByRole('button', { name: '搜尋', exact: true })).toHaveCount(0);
  const category = page.getByLabel('工具類別', { exact: true });
  await category.selectOption('assessment');
  await expect(page.getByRole('heading', { name: 'AI 批改' })).toBeVisible();
  await expect(page.getByRole('button', { name: '移除工具類別篩選：評估' })).toBeVisible();
  await page.setViewportSize({ width: 1024, height: 900 });
  await expect(page.getByRole('button', { name: '評估', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.setViewportSize({ width: 375, height: 900 });
  await page.getByRole('button', { name: '科學', exact: true }).click();
  await expect(category).toHaveValue('all');
  await expect(category.locator('option[value="assessment"]')).toBeDisabled();
  await category.selectOption('planning');
  await page.getByRole('button', { name: '移除工具類別篩選：課堂準備' }).click();
  await expect(category).toHaveValue('all');
  await expect(category).toBeFocused();
  await page.getByLabel('搜尋工具').fill('Catalase');
  await expect(page.getByRole('heading', { name: 'Catalase Lab' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Figure Lab' })).toHaveCount(0);
});

test('marketplace uses pills for three types and a removable mobile selection for more', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto('/agents.html');
  await expect(page.getByRole('button', { name: 'AI 教學應用程式' })).toBeVisible();
  await expect(page.getByLabel('應用程式類型')).toBeHidden();
  await page.getByRole('navigation', { name: '流動版導覽' }).getByRole('button', { name: '更多' }).click();
  await page.getByRole('navigation', { name: '其他導覽' }).getByRole('link', { name: 'EdHub' }).click();
  const type = page.getByLabel('應用程式類型');
  await expect(type).toBeVisible();
  await type.selectOption('doc');
  await expect(page.getByRole('button', { name: '移除類型篩選：文件' })).toBeVisible();
  await page.setViewportSize({ width: 1024, height: 900 });
  await expect(page.getByRole('button', { name: '文件', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.setViewportSize({ width: 375, height: 900 });
  await page.getByRole('button', { name: '移除類型篩選：文件' }).click();
  await expect(type).toHaveValue('all');
  await expect(type).toBeFocused();
  await type.selectOption('doc');
  await page.getByRole('navigation', { name: '流動版導覽' }).getByRole('link', { name: 'EdMarket 應用程式' }).click();
  await expect(page.getByRole('button', { name: '全部', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('navigation', { name: '流動版導覽' }).getByRole('button', { name: '更多' }).click();
  await page.getByRole('navigation', { name: '其他導覽' }).getByRole('link', { name: 'EdHub' }).click();
  await expect(type).toHaveValue('all');
  await page.getByLabel('搜尋教學應用程式與助手').fill('不存在');
  await expect(page.locator('#empty')).toBeVisible();
});

test('toolbox disables categories without tools for the selected subject and level', async ({ page }) => {
  await page.goto('/toolbox.html');
  await page.getByRole('button', { name: '中文', exact: true }).click();
  const all = page.getByRole('button', { name: '全部工具', exact: true });
  const assessment = page.getByRole('button', { name: '評估', exact: true });
  const planning = page.getByRole('button', { name: '課堂準備', exact: true });
  await assessment.click();
  await page.getByRole('button', { name: '科學', exact: true }).click();
  await expect(all).toHaveClass(/on/);
  await expect(assessment).toBeDisabled();
  await expect(planning).toBeEnabled();
  await expect(page.getByRole('button', { name: '讀寫教學', exact: true })).toBeDisabled();
  await expect(page.getByRole('button', { name: '行政與家校', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: '中學' }).click();
  await expect(planning).toBeEnabled();
  await page.locator('#searchInput').fill('不存在的工具');
  await expect(planning).toBeEnabled();
  await expect(assessment).toBeDisabled();

  await page.locator('#searchInput').clear();
  await page.getByRole('button', { name: '數學 即將推出' }).click();
  await expect(page.locator('#comingSoon')).toBeVisible();
  await expect(planning).toBeDisabled();
  await expect(all).toBeEnabled();
  await page.getByRole('button', { name: '中文', exact: true }).click();
  await expect(assessment).toBeEnabled();
  await expect(planning).toBeEnabled();
});

test('category availability follows school level and resets an unavailable selection', async ({ page }) => {
  await page.route('**/toolbox.html', async route => {
    const response = await route.fetch();
    const html = await response.text();
    const marker = "let level = 'primary';";
    expect(html).toContain(marker);
    await route.fulfill({
      response,
      body: html.replace(marker, `TOOLS.push({name:'Level test', en:'Level test', desc:'Test',
        subject:'sci', cat:'admin', level:'secondary', color:'blue', icon:'doc'});\n${marker}`)
    });
  });
  await page.goto('/toolbox.html');
  await page.getByRole('button', { name: '科學', exact: true }).click();
  const admin = page.getByRole('button', { name: '行政與家校', exact: true });
  await expect(admin).toBeDisabled();
  await page.getByRole('button', { name: '中學' }).click();
  await expect(admin).toBeEnabled();
  await admin.click();
  await expect(page.getByRole('heading', { name: 'Level test' })).toBeVisible();
  await page.getByRole('button', { name: '小學' }).click();
  await expect(admin).toBeDisabled();
  await expect(page.getByRole('button', { name: '全部工具', exact: true })).toHaveClass(/on/);
  await expect(page.getByRole('heading', { name: 'Catalase Lab' })).toBeVisible();
});

test('toolbox search and filters remain usable at narrow widths', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/toolbox.html');

  for (const width of [320, 375, 500, 600, 768, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const search = await page.locator('.search').boundingBox();
    const input = await page.locator('#searchInput').boundingBox();
    const level = await page.locator('.seg-toggle').boundingBox();
    expect(input.width).toBeGreaterThanOrEqual(150);
    expect(input.x + input.width).toBeLessThanOrEqual(search.x + search.width);
    const placeholderFits = await page.locator('#searchInput').evaluate(element => {
      const style = getComputedStyle(element);
      const context = document.createElement('canvas').getContext('2d');
      context.font = style.font;
      return context.measureText(element.placeholder).width <= element.clientWidth;
    });
    expect(placeholderFits).toBe(true);
    if (width <= 600) {
      expect(search.y).toBeGreaterThanOrEqual(level.y + level.height);
      expect(level.width).toBeLessThanOrEqual(search.width);
      for (const pill of await page.locator('.pill-row .pill:visible, .tabs-row .pill-sm:visible').all()) {
        const layout = await pill.evaluate(element => {
          const box = element.getBoundingClientRect();
          return { height: box.height, left: box.left, right: box.right };
        });
        expect(layout.height).toBeGreaterThanOrEqual(44);
        expect(layout.left).toBeGreaterThanOrEqual(0);
        expect(layout.right).toBeLessThanOrEqual(width);
      }
    }
  }

  await page.setViewportSize({ width: 320, height: 900 });
  await page.getByRole('button', { name: '科學', exact: true }).click();
  await page.getByRole('button', { name: '中學' }).click();
  await page.getByLabel('工具類別', { exact: true }).selectOption('planning');
  await page.locator('#searchInput').fill('Catalase');
  await expect(page.getByRole('heading', { name: 'Catalase Lab' })).toBeVisible();
});

test('toolbox groups subject and school level before search', async ({ page }) => {
  await page.goto('/toolbox.html');
  await expect(page.getByText('學段', { exact: true })).toBeVisible();

  for (const width of [320, 375, 600, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const subjects = await page.locator('.pill-row').boundingBox();
    const level = await page.locator('.seg-toggle').boundingBox();
    const search = await page.locator('.search').boundingBox();
    const category = await page.locator('.tabs-row').boundingBox();
    expect(search.y).toBeGreaterThanOrEqual(level.y + level.height);
    expect(category.y).toBeGreaterThanOrEqual(search.y + search.height);
    if (width <= 600) expect(level.y).toBeGreaterThanOrEqual(subjects.y + subjects.height);
    if (width === 1440) expect(level.x).toBeGreaterThanOrEqual(subjects.x + subjects.width);
  }
});

for (const path of ['/toolbox.html', '/agents.html#edhub']) {
  test(`${path}: compact controls keep generous touch areas`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await page.goto(path);
    const buttons = page.locator(path === '/toolbox.html'
      ? '.pill-row button:visible, .tabs-row .pill-sm:visible, .seg-toggle button:visible'
      : '.type-tab:visible, .hub-vis button');
    await expect(buttons).toHaveCount(path === '/toolbox.html' ? 6 : 3);
    for (const width of [320, 375, 500, 700]) {
      await page.setViewportSize({ width, height: 900 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      for (const button of await buttons.all()) {
        const size = await button.evaluate(element => {
          const box = element.getBoundingClientRect();
          const visual = getComputedStyle(element, '::before');
          return { width: box.width, height: box.height, visualHeight: parseFloat(visual.height) };
        });
        expect(size.width).toBeGreaterThanOrEqual(44);
        expect(size.height).toBeGreaterThanOrEqual(44);
        expect(size.visualHeight).toBeLessThanOrEqual(36);
      }
      for (const group of await page.locator('.compact-choices').all()) {
        const boxes = await group.locator('> button:visible').evaluateAll(elements =>
          elements.map(element => {
            const box = element.getBoundingClientRect();
            return { left: box.left, right: box.right, top: box.top, bottom: box.bottom };
          })
        );
        for (let i = 0; i < boxes.length; i++) {
          for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i], b = boxes[j];
            expect(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top).toBe(true);
          }
        }
      }
    }

    await page.setViewportSize({ width: 375, height: 900 });
    if (path === '/toolbox.html') {
      const level = await page.locator('.seg-toggle').boundingBox();
      const search = await page.locator('.search').boundingBox();
      expect(level.width).toBeLessThan(search.width - 32);
      const subject = page.getByRole('button', { name: '科學', exact: true });
      expect((await subject.boundingBox()).width).toBeLessThan(120);
      await page.getByRole('button', { name: '中文', exact: true }).click();
      await subject.click({ position: { x: 10, y: 1 } });
      await expect(subject).toHaveClass(/on/);
    } else {
      const type = page.getByLabel('應用程式類型');
      expect((await type.boundingBox()).height).toBeGreaterThanOrEqual(44);
      await type.selectOption('slides');
      await expect(page.getByRole('button', { name: '移除類型篩選：簡報' })).toBeVisible();
    }
  });
}

test('science toolbox offers the real resources at either level without claiming suitability', async ({ page }) => {
  await page.goto('/toolbox.html');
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
  await page.getByRole('button', { name: '中學' }).click();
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
  await page.goto('/toolbox.html');
  await page.getByRole('button', { name: '科學', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Pancreatic Protease Investigation', exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('science resource opens by keyboard in a new tab', async ({ page, context }) => {
  await context.route('https://enzyme-workshop-figurelab-groupsync.netlify.app/', route =>
    route.fulfill({ contentType: 'text/html', body: 'Figure Lab' })
  );
  await page.goto('/toolbox.html');
  await page.getByRole('button', { name: '科學', exact: true }).click();
  const card = page.getByRole('link').filter({ has: page.getByRole('heading', { name: 'Figure Lab', exact: true }) });
  await card.focus();
  const popupPromise = context.waitForEvent('page');
  await page.keyboard.press('Enter');
  const popup = await popupPromise;
  await popup.waitForLoadState();
  await expect(popup).toHaveURL('https://enzyme-workshop-figurelab-groupsync.netlify.app/');
  await expect(page).toHaveURL(/\/toolbox\.html$/);
});

test('marketplace and hub retain their own search and description', async ({ page }) => {
  await page.goto('/agents.html');
  await expect(page.locator('.hero .sub')).toContainText('EdMarket');
  await page.getByLabel('搜尋教學應用程式與助手').fill('AI 中文作文批改');
  await expect(page.locator('#vendorGrid .acard')).toHaveCount(1);
  await page.getByLabel('搜尋教學應用程式與助手').clear();
  await page.locator('.ps-sidebar').getByRole('link', { name: 'EdHub' }).click();
  await expect(page.locator('.hero .sub')).toContainText('其他老師');
  await expect(page.getByRole('button', { name: '校本' })).toBeVisible();
  await page.getByLabel('搜尋教學應用程式與助手').fill('不存在');
  await expect(page.locator('#empty')).toBeVisible();
});

test('EdHub filters stay readable and usable on narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/agents.html#edhub');

  for (const width of [280, 320, 375, 600, 768]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    for (const button of await page.locator('.type-tab:visible, #hubSect .pill-sm').all()) {
      const layout = await button.evaluate(element => {
        const range = document.createRange();
        range.selectNodeContents(element.lastChild);
        const box = element.getBoundingClientRect();
        return { lines: range.getClientRects().length, left: box.left, right: box.right, height: box.height };
      });
      expect(layout.lines).toBe(1);
      expect(layout.left).toBeGreaterThanOrEqual(0);
      expect(layout.right).toBeLessThanOrEqual(width);
      if (width <= 700) expect(layout.height).toBeGreaterThanOrEqual(44);
    }
  }

  await page.setViewportSize({ width: 320, height: 900 });
  await page.getByRole('button', { name: '私人' }).click();
  await page.getByLabel('應用程式類型').selectOption('doc');
  await expect(page.getByRole('heading', { name: '中文週家長通告' })).toBeVisible();
  await page.locator('#libSearch').fill('不存在的項目');
  await expect(page.locator('#empty')).toBeVisible();
});

test('library pills still filter materials', async ({ page }) => {
  await page.goto('/material-library.html');
  const source = page.getByRole('button', { name: '組合教材' });
  await source.click();
  await expect(source).toHaveClass(/on/);
  await expect(page.locator('#tbody')).toContainText('散文閱讀理解工作紙');
  await expect(page.locator('#tbody')).not.toContainText('支援組工作紙 v2');
});

test('library upload button opens and closes its panel', async ({ page }) => {
  await page.goto('/material-library.html');
  const upload = page.getByRole('button', { name: '上載教材' });
  await upload.click();
  await expect(page.locator('#upPanel')).toBeVisible();
  await upload.click();
  await expect(page.locator('#upPanel')).toBeHidden();
});

test('shared buttons preserve the grouping action', async ({ page }) => {
  await page.goto('/groups.html');
  await page.getByRole('button', { name: '新增分組' }).click();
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
  const link = page.getByRole('link', { name: '前往教材庫查看 →' });
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/material-library\.html/);
  await expect(page.locator('#tbody')).toContainText('中二《背影》閱讀理解工作紙.docx · 驗證報告');
});

test('Ideas Lab material composition filters sources and saves its basket', async ({ page }) => {
  await page.goto('/materials.html?p=p2');
  await expect(page.locator('#p2')).toBeVisible();
  await page.getByRole('button', { name: '教育城資源' }).click();
  await expect(page.locator('#resList')).not.toContainText('《背影》課文分析框架');
  await page.locator('.res').filter({ hasText: '散文閱讀理解題庫' }).getByRole('button', { name: '＋加入' }).click();
  await expect(page.locator('#bCount')).toHaveText('1');
  await page.getByRole('button', { name: '組合成工作紙 →' }).click();
  await expect(page.getByRole('link', { name: '前往教材庫查看 →' })).toBeVisible();
});

test('Ideas Lab cross-subject workflow generates and saves a review invitation', async ({ page }) => {
  await page.goto('/materials.html?p=p3');
  await page.getByRole('button', { name: '數學' }).click();
  await expect(page.locator('#xsTheme')).toHaveValue('詩詞中的數 — 對仗、格律與數列規律');
  await page.getByRole('button', { name: '生成大綱' }).click();
  await expect(page.locator('#xsOutline')).toBeVisible();
  await page.getByRole('button', { name: '邀請科學科同事共同審訂 →' }).click();
  await expect(page.getByRole('link', { name: '前往教材庫查看 →' })).toBeVisible();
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

test('learning records use neutral text summaries instead of table trend lines', async ({ page }) => {
  await page.goto('/insights.html');
  await expect(page.locator('#trendOverview svg polyline')).toHaveCount(4);
  const rows = page.locator('#tbody tr');
  await expect(rows.locator('svg')).toHaveCount(0);
  await expect(rows.locator('.trend')).toHaveText(['▲ 進步中', '▲ 進步中', '▶ 大致持平', '▼ 需要關注']);
  const colors = await rows.locator('.trend').evaluateAll(labels => labels.map(label => getComputedStyle(label).color));
  expect(new Set(colors).size).toBe(1);

  await page.getByRole('button', { name: '增潤組', exact: true }).click();
  await expect(page.locator('#trendOverview svg polyline')).toHaveCount(3);
  await expect(rows.locator('svg')).toHaveCount(0);
  await expect(rows.locator('.trend').first()).toHaveText('▲ 穩固');
});

test('learning record ability markers match the chart and legend when changing groups', async ({ page }) => {
  await page.goto('/insights.html');
  let allColors;
  for (const group of ['全班', '支援組']) {
    await page.getByRole('button', { name: group, exact: true }).click();
    const colors = await page.evaluate(() => {
      const color = el => getComputedStyle(el).backgroundColor;
      return {
        markers: Array.from(document.querySelectorAll('#tbody .ability-dot'), color),
        legend: Array.from(document.querySelectorAll('#trendOverview .ability-dot'), color),
        lines: Array.from(document.querySelectorAll('#trendOverview polyline'), el => getComputedStyle(el).stroke),
        names: Array.from(document.querySelectorAll('#tbody tr td:first-child'), el => el.textContent.trim()),
      };
    });
    expect(colors.markers.length).toBeGreaterThan(0);
    expect(colors.markers).toEqual(colors.legend);
    expect(colors.markers).toEqual(colors.lines);
    if (group === '全班') {
      allColors = Object.fromEntries(colors.names.map((name, i) => [name, colors.markers[i]]));
    } else {
      expect(colors.markers).toEqual(colors.names.map(name => allColors[name]));
    }
  }
});

test('learning record chart lines fluctuate within each group', async ({ page }) => {
  await page.goto('/insights.html');
  for (const group of ['全班', '增潤組', '核心組', '支援組']) {
    await page.getByRole('button', { name: group, exact: true }).click();
    const directions = await page.locator('#trendOverview polyline').evaluateAll(lines => lines.map(line => {
      const points = line.getAttribute('points').split(' ').map(point => Number(point.split(',')[1]));
      return points.slice(1).map((point, index) => Math.sign(point - points[index]));
    }));
    expect(directions.length).toBeGreaterThan(0);
    for (const line of directions) {
      expect(line).toContain(1);
      expect(line).toContain(-1);
    }
  }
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

test('trend rows keep names, charts and details together on mobile', async ({ page }) => {
  for (const [path, selector] of [
    ['/insights.html', '#tbody tr:not(.empty-row)'],
    ['/dept.html', 'table tbody tr:not(.dim-split)']
  ]) {
    await page.setViewportSize({ width: 320, height: 812 });
    await page.goto(path);
    const row = page.locator(selector).first();
    const name = await row.locator('td').first().boundingBox();
    const trend = await row.locator('.trend-cell').boundingBox();
    expect(name.width, path).toBeGreaterThanOrEqual(200);
    expect(trend.y, path).toBeGreaterThanOrEqual(name.y + name.height);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.setViewportSize({ width: 1024, height: 812 });
    const desktopName = await row.locator('td').first().boundingBox();
    const desktopTrend = await row.locator('.trend-cell').boundingBox();
    expect(desktopTrend.x, path).toBeGreaterThan(desktopName.x + desktopName.width - 1);
  }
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
