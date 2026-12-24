# EdCity AI Prototype

This repository is a static, browser-only prototype suite. Open an HTML page directly or
serve the folder with:

```bash
python3 -m http.server 4173
```

## Teacher navigation

`index.html` is the EdCity.ai chat home. The shared navigation links to the
subject assistants, teaching toolbox, EdMarket and EdHub. Existing `chat.html`
links redirect to the chat home, preserving query strings and fragments when
JavaScript is enabled.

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

The teacher shell is used by the toolbox and tool form, chat, assistant directory, marketplace,
material library, trial invitations, groups, group access requests, marking,
and both Ideas Lab pages. Its desktop sidebar can be collapsed using the
top-left toggle, which stays in place in both states. The preference is saved
in browser local storage and retained across pages and visits. In the collapsed
sidebar, destination names appear on hover or keyboard focus; at 900px and below,
teacher pages other than the home show a compact EdCity home link above their
content. A bottom bar provides shortcuts to EdCity.ai, the assistant directory, the
toolbox and EdMarket; More contains the remaining destinations and usage action.
The layout and colors are a manual
Figma snapshot, with the More menu added to accommodate the prototype's links.
The directory uses `subject-context.js`; set a subject's `url` there when its
team provides a POC link. Missing links remain visibly unavailable.
EdMarket and EdHub have separate sidebar entries (EdHub appears under More on
mobile); each opens its own catalogue view without an additional source switch.
Role-specific pages still use their own sidebars. Subscription management, usage
reports, EdData, the records console and the roster use a compact school-admin
navigation menu on narrow screens; vendor pages and vetting use the same pattern
with their own labels.
Wide comparison tables scroll in labelled, keyboard-accessible regions.

`utilities` accepts `usageModal` and `demoNav`. A standalone page should pass
`{ role: 'standalone' }` or omit `PageShell.mount()` entirely.
The walkthrough navigation is hidden across the suite by default; it can be
re-enabled for internal use with the `demoNav` feature flag on pages that load
`feature-flags.js`.
When using the usage utility, a page can add a disabled
`<button data-usage-trigger>`; the shell enables it after the dialog loads.

## Teaching toolbox

The toolbox opens with Science selected and includes links to external workshop tools and resources.
Their school levels have not been confirmed, so they appear under both level
filters with an explicit label. External services open in a new tab; access
credentials are not stored in the prototype.
Returning from a tool form restores the toolbox subject, level, category and
search filters. The lesson-plan form shows lesson-specific options and example
output; it remains a static prototype rather than a real generator.

## Shared UI styles

Include `components.css` to use the existing filter pills: `.pill` for the
primary filter and `.pill-sm` for secondary filters. Add the `on` class to the
selected button. Use `.btn` for the existing primary button and `.btn.ghost`
for its secondary variant. These styles use the page's `--line`, `--ink-2`,
`--ec-blue`, and `--ec-blue-dark` color variables. Page-specific behavior
remains in each page; the Ideas Lab material-source and learning-record group
filters use the shared small pill. The primary button's hover state uses the
Figma on-light 25% black state layer. Button dimensions and colors are a manual
Figma snapshot; the prototype does not import the React design-system package.

List searches provide a keyboard-accessible clear button when populated. Clearing
dispatches an input event to refresh the page's results and returns focus to the field.
Catalogue searches occupy 68% of their row on wider screens and use the full row
on screens 900px wide or narrower.

Sidebar and mobile navigation retain their line icons. Other labelled controls
omit decorative icons; keep selection and status indicators, and icons where
a control becomes icon-only, such as in the compact chat composer.

For card actions, load `application-baseline.css` and put `.card-actions` inside
the card's `.card-action-container`. Place the primary action first in the
markup, followed by secondary actions. The primary appears on the right in a
wide card and first in a full-width stack when the card is narrow.
Use `.equal-actions` alongside `.card-actions` when alternatives have no
primary action. Dialogs can use `.dialog-actions` for the same ordering,
stacking at the mobile viewport breakpoint.

The class selectors on groups, insights, access requests and trial invitations
share styles in `components.css` and interaction in `class-switcher.js`. Each
page still supplies its own class options and `switchClass` behavior. Options
are buttons, and the selector supports keyboard operation and Escape dismissal.
`.shared-tabs` provides the common line-tab appearance while each page retains
its own tab behavior, accent and status colors.

The shared usage dialog uses the browser's modal dialog behavior and adapts its
navigation to narrow screens. The marketplace, chat tool-preview and student
assignment dialogs also trap focus and return it to the originating control
when dismissed.
On mobile, the chat composer places voice and send beside the expanding input,
with labelled tool, model and source controls below it. Composer options support
keyboard activation and Escape dismissal.
The marketplace and toolbox use live search and category pills; on mobile,
longer category lists use a dropdown with a removable selected filter. EdHub's
sharing filters move below its heading so their labels remain readable.
Mobile filter labels sit above their controls, with tighter spacing within
each group than between groups.
The toolbox groups subject and school-level controls ahead of search, stacking
them on narrow screens.
Tool categories without items for the chosen subject and school level are
disabled; search text does not change their availability.
The remaining mobile filter pills use content-sized, 36px-high visual controls
with at least 44px touch targets; `.compact-choices` opts a group into this treatment.
The material library presents readable material cards on mobile, with a source
dropdown and a removable pill for the selected source; desktop retains its table.
The material-composition source filter uses the same mobile pattern. Selected
mobile filter pills use Figma's dark brand-strong fill while retaining 44px
touch targets. List searches use `.list-search` for shared sizing and focus
styling; labels and filtering behavior remain specific to each page. The
library status cards and roster multi-select and sorting remain separate
controls. These styles are adapted to the prototype rather than a pixel-exact
implementation of the Figma examples.

At 700px and below, `responsive-tables.css` turns trend, directory, usage,
subscription and account rows into labelled cards while preserving desktop tables.
Roster selection and bulk-preview tables remain scrollable comparisons; student
and role comparisons keep their selection and name columns visible. The journey
and ecosystem documents use `document-responsive.css` and
`document-responsive.js` for mobile navigation and scrollable comparison tables.

Teacher pages use the `--space-*` variables in `page-shell.css`, a manual snapshot
of the 2px–80px primary spacing tokens in Figma's `edcity` mode. Page gutters use 32px
on desktop and 16px at 900px and below; chat uses the same horizontal gutters.
Recurring card, filter and section spacing uses the scale where appropriate.
Out-of-scale values, border compensation, compact controls and mobile
navigation clearance remain intentional exceptions. The snapshot does not
automatically sync with Figma.

For a shared page-heading row, use `.page-head.shared-page-head` with a
`.ph-text` child containing the title and description. Place any page action
beside `.ph-text`; the row wraps as needed. The surrounding `.hero`, colors,
and spacing remain page-specific. The toolbox, marketplace, and material
library use this layout.

## Typography

Load `fonts.css` followed by `typography.css` on EdCity application pages.
Use `var(--type-family-ui)` for the font stack and `var(--type-root-size)`
for the existing 18px root size. The `.type-page-title` and
`.type-page-description` classes provide shared heading and description
styles; colors, spacing and layout remain page-specific. The corresponding
`--type-page-*` variables can also be used directly for existing selectors.

Application pages load Noto Sans HK from Google Fonts; an internet connection
is needed to download it. If the font cannot be loaded, the system font stack
is used instead. Requests for the font are made to Google's servers. Noto Sans
HK is licensed under the [SIL Open Font License 1.1](https://github.com/google/fonts/blob/main/ofl/notosanshk/OFL.txt).
Main headlines use the design system's bundled Aspekta variable font for Latin
characters and Noto Sans HK for Chinese. Aspekta is licensed under the SIL
Open Font License 1.1; its notice and license are in `fonts/Aspekta-OFL.txt`.
The positioning and ecosystem pages retain their own typography.

Application pages load `application-baseline.css` after their page styles. It
applies the Figma HK heading and large-paragraph styles and selected design
system light-mode colors. It uses the existing 900px layout breakpoint for
narrow typography and retains the 18px root size so other layout dimensions do
not change. These values are a manual snapshot; they do not sync automatically
with Figma or the design system. The chat's image-based heading is excluded.

When updating the baseline, check the current Figma styles and variables first,
then compare them with the design system's exported `colors.css` and component
styles. Figma takes precedence where they differ. Reconcile any differences
with the design-system work before replacing the prototype snapshot; review
representative desktop and narrow layouts and run the browser tests. The React
package is not yet published, and importing it directly into this static
prototype is not required for these updates.

## Browser tests

With Python 3 and Node.js 20 or newer, install the test dependency and
Playwright's Chromium once:

```bash
npm ci
npx playwright install chromium
```

Run `npm test`. The suite starts its own local server with an enlarged connection
queue for concurrent browser workers on port 41837; the port must be free. To
use an installed Chrome instead, run
`PLAYWRIGHT_CHROMIUM_CHANNEL=chrome npm test`.

