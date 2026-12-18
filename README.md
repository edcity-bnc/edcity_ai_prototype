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

