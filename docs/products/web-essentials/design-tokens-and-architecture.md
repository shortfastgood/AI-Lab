---
type: Product Specification
title: Design Tokens and Architecture
description: Architecture for maintainable pure-CSS pages using design tokens and Cascade Layers.
status: draft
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
    outline: 3px solid rgb(40 116 66 / 0.35);
    outline-offset: 3px;
  }
}
```

The `body` rule connects the page to the token system:

* `min-width` protects the application from layouts narrower than the supported compact width.
* `background` and `color` establish the default application color contrast.
* `font-family` makes the tokenized font stack the inheritance source for text and form controls.
* `line-height` provides a readable global text rhythm without defining component-specific typography.

The button and link rule removes the temporary tap highlight on WebKit-based mobile browsers. This is safe only because the layer also provides `:focus-visible`, which preserves a clear keyboard focus indicator. Focus must not be removed globally without a visible replacement.

The shared button transition and hover movement establish a common interaction response across unstyled and component buttons. More specific components can still override this behavior in later layers. Motion-sensitive requirements should be handled explicitly if this interaction pattern is reused in production, for example by respecting `prefers-reduced-motion`.

The `base` layer sits between `reset` and `layout`. It should contain stable document-level defaults and shared interaction states, but not component appearance, grid structure, or page-specific positioning. Keeping those concerns in later layers limits the scope of global rules and makes component overrides predictable.

## Standardizing CSS Variables

A maintenable pure CSS page requires a clear design token architecture. A stylesheet using native CSS @layer directives establish strict precedence without relying on !important or high-specificity selector chains.

```css
@layer tokens {
  :root {
    color-scheme: light dark;

    /* Native Light/Dark adaptive token definitions */
    --color-bg-app: light-dark(#f8fafc, #0f172a);
    --color-bg-surface: light-dark(#ffffff, #1e293b);
    --color-bg-subtle: light-dark(#f1f5f9, #334155);
    --color-border: light-dark(#e2e8f0, #334155);

    --color-text-primary: light-dark(#0f172a, #f8fafc);
    --color-text-secondary: light-dark(#475569, #cbd5e1);
    --color-text-muted: light-dark(#94a3b8, #64748b);

    --color-brand-primary: #2563eb;
    --color-brand-light: #eff6ff;
    --color-success: #16a34a;
    --color-warning: #d97706;
    --color-danger: #dc2626;

    /* Typography & Spacing Scale */
    --font-sans: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    --font-mono: ui-monospace, 'Cascadia Code', 'Fira Code', monospace;

    --space-xs: 0.25rem;  /* 4px */
    --space-sm: 0.5rem;   /* 8px */
    --space-md: 1rem;     /* 16px */
    --space-lg: 1.5rem;   /* 24px */
    --space-xl: 2rem;     /* 32px */

    /* Elevation & Radius */
    --radius-sm: 6px;
    --radius-md: 10px;
    --radius-lg: 16px;
    --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
    --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1);
    --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1);

    /* Layout Dimensions */
    --sidebar-width: 260px;
    --sidebar-collapsed-width: 72px;
    --header-height: 64px;
    --transition-speed: 0.25s;
    --transition-easing: cubic-bezier(0.4, 0, 0.2, 1);
  }
}
```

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
    transition: grid-template-columns var(--transition-speed) var(--transition-easing);
  }

  .app-header {
    grid-area: header;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 var(--space-lg);
    background-color: var(--color-bg-surface);
    border-bottom: 1px solid var(--color-border);
    position: sticky;
    top: 0;
    z-index: 100;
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

  @media (max-width: 47rem) {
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

The JSON file is the design configuration. The paired instructions file contains the instance-specific prompt and the procedure for applying it. Both are authoring inputs. The browser must not be required to fetch, parse, or interpret either file. AI may generate or revise static HTML, CSS, and JavaScript, but the resulting files require review against the shared component specifications and the selected instance configuration.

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
    transition: all var(--transition-speed) var(--transition-easing);
  }

  .nav-item:hover,
  .nav-item.active {
    background-color: var(--color-brand-light);
    color: var(--color-brand-primary);
    border-left-color: var(--color-brand-primary);
  }
}
```
