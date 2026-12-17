---
type: Product Specification
title: Design Tokens and Architecture
description: Architecture for maintainable pure-CSS pages using design tokens and Cascade Layers.
status: draft
sources:
  - id: heritage-architecture-studio
    resource: https://yashmgupta.github.io/heritage-architecture-studio/
    title: Ancient Architecture Engineering Studio
---
# Design Tokens and Architecture

## Layer Architecture and Initialization

The page initializes the Cascade Layer order before defining any rule:

```css
/* Cascade Layer Architecture */
@layer reset, tokens, base, layout, components, utilities;
```

This first declaration is the layer contract. The layers are listed from the broadest foundation to the most specific overrides:

* `reset` normalizes browser defaults and box sizing.
* `tokens` defines reusable custom properties for color, typography, spacing, radius, elevation, dimensions, and motion.
* `base` defines document defaults and shared interaction states such as focus.
* `layout` defines the application shell and the responsive page structure.
* `components` defines reusable UI components.
* `utilities` defines narrow, intentional overrides used across components.

The declaration must precede all layer blocks. It fixes the precedence order before later declarations can depend on it. A normal declaration in a later layer has higher precedence than a normal declaration in an earlier layer, which keeps overrides predictable without `!important` or increasing selector specificity. Separate layers also let a component use semantic selectors while tokens and layout remain independent.

The page is initialized at runtime only for behavior that CSS and native HTML cannot provide. Its shared JavaScript file loads with `defer`, after the HTML has been parsed and before the page is reported ready. Navigation remains native. The script therefore has the following reasons and order:

1. Locate the checkbox that controls the shared sidebar state.
2. Read the validated compact/extended preference from browser-local storage.
3. Restore the checkbox state so the existing `:has()` CSS rules continue to control the layout.
4. Save the preference when the user changes the checkbox.
5. Restore it again when the browser shows a page from its navigation history.

The script does not duplicate the layout decision in JavaScript. CSS remains responsible for grid dimensions, visibility, transitions, and responsive behavior. JavaScript only preserves the HTML state that those CSS selectors consume.

## Responsive Dimensions and Typography

Typography, spacing, and application-shell dimensions follow [Responsive Dimensions and Typography](responsive-dimensions-and-typography.md). The baseline application profiles are Compact below `40rem`, Medium from `40rem` below `72rem`, and Wide from `72rem`.

Semantic type and spacing tokens `SHOULD` use `clamp()` so the presentation adapts continuously inside the static viewport-profile structure. JavaScript `MUST NOT` measure or choose viewport profiles. Table column profiles remain container-based and are not replaced by application viewport media queries.

## Modern CSS Color Declarations

The implementation should prefer modern CSS color functions over hexadecimal or legacy RGB strings when the selected color space is intentional. The main choices are `color()`, `lch()`, `lab()`, `oklch()`, and `oklab()`.

```css
:root {
  --color-brand-primary: light-dark(oklch(49.70% 0.0744 43.43), oklch(74.95% 0.0729 50.87));
  --color-brand-wide-gamut: color(display-p3 0.62 0.35 0.24);
  --color-neutral-light: lab(96% 0 0);
  --color-neutral-mixed: lch(96% 2 250);
  --color-text-on-brand: oklab(98% 0 0);
}
```

`oklch()` and `oklab()` describe color in improved perceptual spaces. Their lightness values correspond more consistently to perceived brightness than many RGB or HSL scales. `oklch()` is especially useful for design tokens because it separates lightness, chroma, and hue; a single hue can therefore be varied without changing the basic model unexpectedly.

`lch()` and `lab()` provide CIE perceptual color spaces that are more useful than RGB for controlled color relationships. `lch()` exposes lightness, chroma, and hue directly, while `lab()` exposes lightness and the green-red and blue-yellow opponent axes.

The `color()` function addresses an explicit color space and is the preferred option for a known wide-gamut destination. For example, `color(display-p3 0.16 0.45 0.23)` can represent display-P3 values that are outside the traditional sRGB gamut.

Advantages of these declarations include:

* more predictable perceptual lightness for text and surface pairs;
* more stable scales for hover, active, focus, disabled, and dark-theme states;
* direct control of chroma and hue instead of six-digit hex or three-channel RGB values;
* access to wider gamuts when the browser and display support them;
* better control of color interpolation and generated gradients or transitions;
* semantic separation of color intent from a device-specific output format.

Modern color syntax should use sRGB-compatible fallbacks when broad legacy-browser support is required:

```css
.button {
  background: #86543f;
  background: oklch(49.70% 0.0744 43.43);
}
```

The fallback declaration comes first so an unsupported function is ignored and the next declaration can provide the modern value when supported. Tokens should not mix multiple spaces only for the sake of variety. Choose `oklch()` or `oklab()` for the common semantic token scale, use `lab()` or `lch()` when the CIE model is specifically needed, and use `color()` for an explicitly addressed wide-gamut or other supported color space.

## Reset Layer

The `reset` layer initializes a small, deliberate set of browser defaults before tokens, base styles, layout, and components are applied:

```css
@layer reset {
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  body,
  h1,
  h2,
  h3,
  p {
    margin: 0;
  }

  button,
  input {
    font: inherit;
  }

  a {
    color: inherit;
    text-decoration: none;
  }
}
```

Each initialization has a specific purpose:

* `box-sizing: border-box` makes declared widths include padding and borders. This produces predictable grid tracks, cards, controls, and container widths.
* Removing margins from `body`, headings, and paragraphs prevents user-agent spacing from competing with the page's explicit spacing tokens.
* `font: inherit` makes buttons and inputs participate in the typography defined by `body` and their local component instead of preserving browser-specific form-control typography.
* Inherited link color prevents browser blue from entering a design-token color system. Removing the default underline establishes a neutral starting point for component-specific link states.

The reset is intentionally limited. It does not remove list structure, focus indicators, semantic defaults, or browser form behavior that the page still needs. Later layers add those concerns explicitly, so the reset normalizes only the defaults that would otherwise affect layout, typography, or component consistency.

Pseudo-elements are included in the `box-sizing` initialization because generated content must follow the same sizing model as real elements. The `reset` layer has the lowest explicit precedence, which means later layers can change any rule when the component design requires it without using `!important`.

## Base Layer

The `base` layer establishes application-wide document defaults after the reset and before layout or component rules:

```css
@layer base {
  body {
    min-width: 20rem;
    background: var(--color-bg-app);
    color: var(--color-text-primary);
    font-family: var(--font-sans);
    line-height: 1.5;
  }

  h1,
  h2,
  h3 {
    text-wrap: balance;
  }

  button,
  a {
    -webkit-tap-highlight-color: transparent;
  }

  button {
    transition: all 0.3s ease;
  }

  button:hover {
    transform: translateY(-3px);
  }

  :focus-visible {
    outline: 3px solid var(--color-focus-ring);
    outline-offset: 3px;
  }
}
```

The `body` rule connects the page to the token system:

* `min-width` protects the application from layouts narrower than the supported compact width.
* `background` and `color` establish the default application color contrast.
* `font-family` makes the tokenized font stack the inheritance source for text and form controls.
* `line-height` provides a readable global text rhythm without defining component-specific typography.

The `h1`, `h2`, and `h3` rule sets `text-wrap: balance` as the document default for top-level headings. It balances their line lengths without changing paragraph, table-cell, or long-form text wrapping. A component `MAY` override the property when its measured line length needs a different treatment.

The `tokens` layer sets `accent-color` once on `:root`. Native form controls use that inherited document accent, while the same token remains available to custom application elements such as SVG accents:

```css
@layer tokens {
  :root {
    accent-color: var(--color-accent);
  }
}
```

Do not restyle native checkbox, radio, range, progress, or meter internals merely to imitate an accent color. A component may override the property for a semantic reason, but it `MUST` remain documented and `MUST` preserve the browser's accessible native interaction behavior.

The button and link rule removes the temporary tap highlight on WebKit-based mobile browsers. This is safe only because the layer also provides `:focus-visible`, which preserves a clear keyboard focus indicator. Focus must not be removed globally without a visible replacement.

The shared button transition and hover movement establish a common interaction response across unstyled and component buttons. More specific components can still override this behavior in later layers. Motion-sensitive requirements should be handled explicitly if this interaction pattern is reused in production, for example by respecting `prefers-reduced-motion`.

The `base` layer sits between `reset` and `layout`. It should contain stable document-level defaults and shared interaction states, but not component appearance, grid structure, or page-specific positioning. Keeping those concerns in later layers limits the scope of global rules and makes component overrides predictable.

## Application Modal Dialogs

Application modals use native `<dialog>` elements with shared component presentation:

* a semitransparent application-surface backdrop keeps the underlying page visually identifiable;
* no modal uses an opaque black page backdrop;
* opening and closing transition opacity and position for approximately one second;
* closing uses the same CSS transition as opening instead of disappearing immediately;
* the transition includes `display` and `overlay` with `allow-discrete` when supported;
* `prefers-reduced-motion` reduces the transition to an effectively immediate duration.

The shared CSS pattern belongs in the application component layer, not in one table or page component:

```css
@layer components {
  dialog {
    opacity: 0;
    transform: translateY(0.75rem) scale(0.985);
    transition:
      opacity 1s ease,
      transform 1s ease,
      display 1s allow-discrete,
      overlay 1s allow-discrete;
  }

  dialog[open] {
    opacity: 1;
    transform: translateY(0) scale(1);
  }

  dialog::backdrop {
    opacity: 0;
    background: color-mix(in oklch, var(--color-bg-app) 55%, transparent);
    backdrop-filter: blur(3px);
    transition:
      opacity 1s ease,
      display 1s allow-discrete,
      overlay 1s allow-discrete;
  }

  dialog[open]::backdrop {
    opacity: 1;
  }

  @starting-style {
    dialog[open] {
      opacity: 0;
      transform: translateY(0.75rem) scale(0.985);
    }

    dialog[open]::backdrop {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    dialog,
    dialog::backdrop {
      transition-duration: 0.01ms;
    }
  }
}
```

Filter dialogs, validation dialogs, confirmation dialogs, and record-details dialogs all inherit this presentation. Page-specific dialog markup remains local, but the backdrop and open/close transition remain shared. JavaScript closes a native dialog normally; CSS must provide the closing state and transition.

## Standardizing CSS Variables

A maintainable pure-CSS page requires a clear design token architecture. The implementation uses native CSS `@layer` directives and semantic custom properties so that the page does not rely on `!important` or high-specificity selector chains.

```css
@layer tokens {
  :root {
    color-scheme: light dark;

    /* Heritage-inspired paper, stone, terracotta, and sage tokens */
    --color-bg-app: light-dark(oklch(95.72% 0.0121 96.42), oklch(22.40% 0.0107 151.27));
    --color-bg-surface: light-dark(oklch(98.15% 0.0067 97.35), oklch(25.72% 0.0132 140.45));
    --color-bg-subtle: light-dark(oklch(94.77% 0.0107 100.83), oklch(32.40% 0.0176 135.11));
    --color-bg-header: light-dark(oklch(96.90% 0.0093 99.98 / 0.94), oklch(27.66% 0.0153 141.16 / 0.94));
    --color-border: light-dark(oklch(88.86% 0.0178 117.32), oklch(43.74% 0.0238 135.97));
    --color-border-control: light-dark(oklch(59.32% 0.0224 128.89), oklch(66.52% 0.0249 128.88));

    --color-text-primary: light-dark(oklch(31.84% 0.0162 156.19), oklch(96.65% 0.0149 94.20));
    --color-text-secondary: light-dark(oklch(48.24% 0.0186 139.44), oklch(88.17% 0.0181 120.72));
    --color-text-muted: light-dark(oklch(51.66% 0.0203 140.00), oklch(79.20% 0.0209 128.76));

    --color-brand-primary: light-dark(oklch(49.70% 0.0744 43.43), oklch(74.95% 0.0729 50.87));
    --color-brand-dark: light-dark(oklch(43.36% 0.0680 43.92), oklch(80.04% 0.0666 49.83));
    --color-brand-light: light-dark(oklch(93.46% 0.0169 88.00), oklch(31.87% 0.0211 57.91));
    --color-on-brand: light-dark(oklch(98.65% 0.0130 82.40), oklch(24.08% 0.0119 145.19));
    --color-focus-ring: light-dark(oklch(43.36% 0.0680 43.92), oklch(80.04% 0.0666 49.83));
    --color-accent: light-dark(oklch(52.69% 0.0629 63.15), oklch(79.24% 0.0848 69.61));
    --color-warning-light: light-dark(oklch(96.45% 0.0221 89.79), oklch(35.71% 0.0386 62.92));
    --color-success: light-dark(oklch(52.54% 0.0491 133.81), oklch(81.27% 0.0597 124.66));
    --color-danger: light-dark(oklch(49.29% 0.0844 24.49), oklch(80.12% 0.0830 27.37));

    /* Typography & Spacing Scale */
    --font-sans: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    --font-mono: ui-monospace, 'Cascadia Code', 'Fira Code', monospace;
    --text-2xs: clamp(0.625rem, 0.59rem + 0.2vw, 0.6875rem);
    --text-xs: clamp(0.6875rem, 0.64rem + 0.28vw, 0.75rem);
    --text-sm: clamp(0.75rem, 0.70rem + 0.35vw, 0.8125rem);
    --text-base: clamp(0.875rem, 0.83rem + 0.35vw, 1rem);
    --text-md: clamp(0.875rem, 0.84rem + 0.4vw, 1rem);
    --text-lg: clamp(1rem, 0.96rem + 0.55vw, 1.125rem);
    --text-xl: clamp(1.125rem, 1.08rem + 0.7vw, 1.35rem);
    --text-2xl: clamp(1.35rem, 1.2rem + 1.1vw, 1.8rem);
    --text-3xl: clamp(1.7rem, 1.45rem + 1.8vw, 2.65rem);
    --line-height-tight: 1.1;
    --line-height-base: 1.5;

    --space-xs: clamp(0.25rem, 0.22rem + 0.15vw, 0.35rem);
    --space-sm: clamp(0.5rem, 0.45rem + 0.25vw, 0.75rem);
    --space-md: clamp(0.75rem, 0.65rem + 0.5vw, 1rem);
    --space-lg: clamp(1rem, 0.85rem + 0.75vw, 1.5rem);
    --space-xl: clamp(1.5rem, 1.2rem + 1.25vw, 2.25rem);
    --space-2xl: clamp(2rem, 1.5rem + 2vw, 3rem);

    /* Elevation & Radius */

    --radius-sm: clamp(0.35rem, 0.32rem + 0.15vw, 0.5rem);
    --radius-md: clamp(0.625rem, 0.58rem + 0.35vw, 0.875rem);
    --radius-lg: clamp(0.875rem, 0.78rem + 0.55vw, 1.25rem);

    --shadow-sm: 0 1px 2px oklch(25.72% 0.0132 140.45 / 0.08);
    --shadow-md: 0 14px 35px oklch(25.72% 0.0132 140.45 / 0.12);
    --sidebar-width: clamp(12rem, 11rem + 1vw, 17rem);
    --sidebar-collapsed-width: clamp(4.25rem, 4rem + 0.75vw, 5rem);
    --header-height: clamp(4.25rem, 4rem + 0.5vw, 5rem);
    --transition-speed: 180ms;

    accent-color: var(--color-accent);
  }
}
```

The `light-dark()` tokens allow the same semantic property to resolve to different colors according to the active `light` or `dark` color scheme. The implementation expresses colors with the perceptual `oklch()` function. The heritage-inspired palette uses warm paper surfaces, charcoal-sage text, terracotta brand colors, and olive status colors.[^heritage-architecture-studio] For example, `--color-bg-header` resolves to a translucent warm paper header in light mode and a deep olive-charcoal header in dark mode.

The palette adapts the reference site's hue relationships without copying its low-contrast secondary text. The Small Tracks values maintain a WCAG 2.2 AA target for normal text in both themes, and `--color-border-control`, `--color-on-brand`, and `--color-focus-ring` separate non-text UI and interaction contrast from decorative borders and surfaces.

The extracted light-theme reference values include paper `#f7f6f1`, surface `#faf9f4`, stone `#efeee6`, ink `#2c352f`, terracotta `#86543f`, deep terracotta `#704431`, line `#e1e2d9`, and muted olive `#8f9b76`. Small Tracks keeps these hue families but changes several luminance values. In particular, muted text is darker than the reference so it remains readable at normal size.

[^heritage-architecture-studio]: [Ancient Architecture Engineering Studio](https://yashmgupta.github.io/heritage-architecture-studio/), used as a visual color reference.

## CSS Grid grid-template-areas

The foundation of any pages layout is in its mani application shell. For a dashboard can be header, navigation sidebar, main content body and sticky subpanels. CSS Grid provides a declarative way to structure this app shell using named grid areas.

### HTML Structure (Dashboard Example)

```html
<div class="app-shell">
  <header class="app-header">
    <div class="header-brand">
      <button class="sidebar-toggle" aria-label="Toggle Sidebar">
        <span class="icon-menu"></span>
      </button>
      <h1 class="app-logo">MetricsHub</h1>
    </div>
    <div class="header-actions">
      <input type="search" placeholder="Search analytics..." class="search-input" />
      <button class="user-profile-btn">
        <img src="avatar.jpg" alt="User avatar" class="avatar" />
      </button>
    </div>
  </header>

  <aside class="app-sidebar">
    <nav class="nav-menu">
      <a href="#overview" class="nav-item active">
        <span class="nav-icon">📊</span>
        <span class="nav-label">Overview</span>
      </a>
      <a href="#analytics" class="nav-item">
        <span class="nav-icon">📈</span>
        <span class="nav-label">Analytics</span>
      </a>
      <a href="#orders" class="nav-item">
        <span class="nav-icon">📦</span>
        <span class="nav-label">Orders</span>
      </a>
      <a href="#settings" class="nav-item">
        <span class="nav-icon">⚙️</span>
        <span class="nav-label">Settings</span>
      </a>
    </nav>
  </aside>

  <main class="app-main">
    <!-- Dashboard Cards & Data Section -->
  </main>
</div>
```

### CSS Layout

```css
@layer layout {
  .app-shell {
    display: grid;
    grid-template-rows: var(--header-height) 1fr;
    grid-template-columns: var(--sidebar-width) 1fr;
    grid-template-areas:
      "header header"
      "sidebar main";
    min-height: 100vh;
    background-color: var(--color-bg-app);
    color: var(--color-text-primary);
    font-family: var(--font-sans);
    transition: grid-template-columns var(--transition-speed) ease;
  }

  .app-header {
    grid-area: header;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-lg);
    padding: 0 var(--space-xl);
    background: var(--color-bg-header);
    border-bottom: 1px solid var(--color-border);
    backdrop-filter: blur(12px);
  }

  .app-sidebar {
    grid-area: sidebar;
    background-color: var(--color-bg-surface);
    border-right: 1px solid var(--color-border);
    padding: var(--space-md) 0;
    overflow-y: auto;
    overflow-x: hidden;
  }

  .app-main {
    grid-area: main;
    padding: var(--space-xl);
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: var(--space-xl);
  }

  /* Responsive Viewport Layout Adjustments */
  @media (max-width: 768px) {
    .app-shell {
      grid-template-columns: 0 1fr;
      grid-template-areas:
        "header header"
        "main main";
    }
  }
}
```

## Main content intro layout

Every complete application page starts its `<main>` content with one intro section. The section identifies the page before the first content group, but does not own component appearance.

```html
<main class="app-main">
  <section class="intro-section" aria-labelledby="page-intro-title">
    <div class="intro-row">
      <div>
        <p class="eyebrow">Page category</p>
        <h2 class="intro-title" id="page-intro-title">Page title</h2>
        <p class="intro-copy">Short page context.</p>
      </div>
      <a class="primary-button" href="next-page.html">Page action</a>
    </div>
  </section>

  <!-- Page-specific content -->
</main>
```

The intro belongs to the `layout` layer because `.intro-row` controls alignment, spacing, and the responsive direction of the introductory content. A page action is optional, so the row must also work with one child.

```css
@layer layout {
  .intro-row {
    display: flex;
    align-items: end;
    justify-content: space-between;
    gap: var(--space-lg);
  }

  @media (max-width: 39.999rem) {
    .intro-row {
      align-items: stretch;
      flex-direction: column;
    }
  }
}
```

Keep `.intro-title`, `.intro-copy`, `.eyebrow`, and action appearance in the `components` layer. This preserves the layer contract: the `layout` layer positions the section, while `components` supplies its visual treatment.

## Adding components to main content

Each reusable component has two knowledge files. Use the lowercase, hyphenated component name in both filenames:

```text
<component-name>-architecture.md
<component-name>-specs.md
```

The architecture document explains the component type's shared design decisions, supported variants, markup, state, layer boundaries, and relationship to the page shell. The specification document defines shared behavior with `MUST`, `SHOULD`, and `MAY`, including accessibility, responsive states, edge cases, and acceptance criteria. These two files can describe general concepts and multiple supported variants without selecting one instance-specific design.

The existing [Responsive Table Architecture](table-architecture.md) and [Responsive Table Specifications](table-specs.md) documents demonstrate this paired format.

Keep concrete design configuration and instance-specific application instructions outside the shared documents. Use this pattern:

```text
<instance-name>-<component-name>.json
<instance-name>-instructions.md
```

For a table, the component suffix is `table`, which produces:

```text
<table-name>-table.json
<table-name>-instructions.md
```

The first table instance uses [tracks-table.json](tracks-table.json) for its design and [tracks-instructions.md](tracks-instructions.md) for the instructions and authoring prompt.

Add the component HTML directly inside the page's `<main>`, after the `intro-section` and before any later page-specific content. The component owns its root element and semantic descendants; the page owns placement and the order of components.

```html
<main class="app-main" id="main-content" data-page-content tabindex="-1">
  <section class="intro-section" aria-labelledby="page-intro-title">
    <!-- Intro contract described above -->
  </section>

  <section class="component-name" aria-labelledby="component-name-title">
    <h2 id="component-name-title">Component title</h2>
    <!-- Component-specific semantic HTML -->
  </section>
</main>
```

Add component appearance in a separate local stylesheet named `<component-name>-styles.css`. Load the shared stylesheet first so the layer order and design tokens already exist, then load the component stylesheet:

```html
<link rel="stylesheet" href="styles.css">
<link rel="stylesheet" href="component-name-styles.css">
```

All component rules belong to the `components` layer. A component may use a nested component sublayer when it needs an explicit internal order.

```css
@layer components {
  .component-name {
    /* Component-level layout and appearance */
  }
}
```

Scope selectors to the component root. Do not duplicate reset, token, base, or application-shell rules in the component stylesheet. Do not create unlayered rules merely to override shared styles.

If the component requires JavaScript, add a separate local `<component-name>-code.js` file and load it with `defer`. Load shared `app.js` first when the component depends on shared behavior:

```html
<script src="app.js" defer></script>
<script src="component-name-code.js" defer></script>
```

The component script enhances only the component's local root and behavior. It must preserve native HTML behavior, work with every complete page that loads the component, and have no remote runtime dependency.

An instance instructions document may include the design-application prompt:

```markdown
## Authoring prompt

<!-- Instructions for converting the configuration and specifications into static files -->
```

The JSON file is the design configuration. The paired instructions file contains the instance-specific prompt and the procedure for applying it. AI may generate or revise static HTML, CSS, and JavaScript, but the resulting files require review against the shared component specifications and the selected instance configuration.

By default, the browser does not read the design configuration. A component can make a reviewed exception when the configuration is also a runtime data-validation contract. Tables use this exception: the canonical `<table-name>-table.json` is copied beside local runtime assets and read once to validate user-selected data files. The runtime must not use it to generate layout, CSS, responsive profiles, or Container Queries.

## Collapsible Sidebar via `:has()`

With the CSS :has() relational pseudo-class, state management can be driven purely by DOM state (such as checked checkboxes or data attributes).

```css
@layer layout {
  /* When the toggle button or input inside header is in active state */
  .app-shell:has(.sidebar-toggle[aria-expanded="false"]) {
    grid-template-columns: var(--sidebar-collapsed-width) 1fr;
  }

  /* Collapse label visibility smoothly when sidebar is collapsed */
  .app-shell:has(.sidebar-toggle[aria-expanded="false"]) .nav-label {
    opacity: 0;
    pointer-events: none;
    transform: translateX(-10px);
    display: none;
  }

  .nav-item {
    display: flex;
    align-items: center;
    gap: var(--space-md);
    padding: var(--space-md) var(--space-lg);
    color: var(--color-text-secondary);
    text-decoration: none;
    border-left: 3px solid transparent;
    transition:
      color var(--transition-speed) ease,
      background var(--transition-speed) ease,
      transform var(--transition-speed) ease;
  }

  .nav-item:hover,
  .nav-item.active {
    background-color: var(--color-brand-light);
    color: var(--color-brand-primary);
    border-left-color: var(--color-brand-primary);
  }
}
```
