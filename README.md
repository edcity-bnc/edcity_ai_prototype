# EdCity AI Prototype

This repository is a static, browser-only prototype suite. Open an HTML page directly or
serve the folder with:

```bash
python3 -m http.server 4173
```

## Shared page shell

Most teacher and role pages can use the shared shell:

```html
<link rel="stylesheet" href="fonts.css">
<link rel="stylesheet" href="page-shell.css">
<script src="feature-flags.js"></script>

<main class="main">
  <!-- Page-specific content -->
</main>

<script src="page-shell.js"></script>
<script>
  PageShell.mount(); // teacher shell; current page is selected automatically
</script>
```

The supported presets are:

- `teacher` (default)
- `school-admin`
- `vendor`
- `student`
- `standalone` (no shell)

For a role preset:

```html
<script src="page-shell.js"></script>
<script>
  PageShell.mount({
    role: 'school-admin',
    utilities: ['demoNav']
  });
</script>
```

`utilities` accepts `usageModal` and `demoNav`. A standalone page should pass
`{ role: 'standalone' }` or omit `PageShell.mount()` entirely.

## Shared UI styles

Include `components.css` to use the existing filter pills: `.pill` for the
primary filter and `.pill-sm` for secondary filters. Add the `on` class to the
selected button. Use `.btn` for the existing primary button and `.btn.ghost`
for its secondary variant. These styles use the page's `--line`, `--ink-2`,
`--ec-blue`, and `--ec-blue-dark` color variables. Page-specific behavior
remains in each page.

## Browser tests

With Node.js 20 or newer, install the test dependency and Playwright's Chromium
once:

```bash
npm ci
npx playwright install chromium
```

Run `npm test`. The suite starts its own local server on port 41837; the port
must be free. To use an installed Chrome instead, run
`PLAYWRIGHT_CHROMIUM_CHANNEL=chrome npm test`.

