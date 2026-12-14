---
type: Responsive Scale
title: Responsive Dimensions and Typography
description: Application-wide Compact, Medium, and Wide viewport profiles with clamp-based typography and spacing.
status: draft
generated:
  by: process:llmwiki-maintenance
  at: "2026-12-14T10:22:27.980+01:00"
---
# Responsive Dimensions and Typography

Every application using the Web Essentials approach `MUST` define responsive dimensions and typography at the application scale. The three baseline viewport profiles are:

| Profile | Viewport width `w` | Primary presentation |
| --- | --- | --- |
| Compact | `0rem <= w < 40rem` | Stacked shell, compact spacing, essential navigation and controls |
| Medium | `40rem <= w < 72rem` | Condensed sidebar or shell, two-column content where useful |
| Wide | `72rem <= w` | Expanded shell, full application spacing, multi-column content |

These profiles describe the application viewport. They are separate from a table instance's `Container Query` profiles. A table host must continue to use its own container width and its declared Compact, Medium, and Wide column map.

The baseline profile boundaries match the shared table model, but the application must not infer table column visibility from the viewport. The viewport profile controls the page shell and shared presentation. The table container independently controls table columns and static profile CSS.

## Typography tokens

Typography `MUST` use semantic custom properties instead of repeating isolated pixel or fixed rem values. A size scale `SHOULD` use `clamp()` so text changes continuously between supported viewport extremes:

```css
:root {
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
}
```

The scale should cover only the text roles needed by the application. Components may define local aliases, for example `--table-font-size: var(--text-sm)`, but they must not introduce a second unrelated numeric scale.

The root body text `SHOULD` use `--text-base`. Page titles `SHOULD` use `--text-3xl`, section titles `--text-2xl`, panel titles `--text-lg`, controls `--text-sm` or `--text-base`, and meta text `--text-xs` or `--text-2xs`.

`clamp()` values must preserve readable text at browser zoom and increased text size. A token is not a reason to disable wrapping, shrink controls, or reduce contrast.

## Spacing and dimension tokens

Spacing `MUST` use semantic custom properties and `clamp()` for values that scale across the application:

```css
:root {
  --space-xs: clamp(0.25rem, 0.22rem + 0.15vw, 0.35rem);
  --space-sm: clamp(0.5rem, 0.45rem + 0.25vw, 0.75rem);
  --space-md: clamp(0.75rem, 0.65rem + 0.5vw, 1rem);
  --space-lg: clamp(1rem, 0.85rem + 0.75vw, 1.5rem);
  --space-xl: clamp(1.5rem, 1.2rem + 1.25vw, 2.25rem);
  --space-2xl: clamp(2rem, 1.5rem + 2vw, 3rem);

  --header-height: clamp(4.25rem, 4rem + 0.5vw, 5rem);
  --sidebar-width: clamp(12rem, 11rem + 1vw, 17rem);
  --sidebar-collapsed-width: clamp(4.25rem, 4rem + 0.75vw, 5rem);
}
```

The application shell should use these tokens for the header height, sidebar widths, page gutters, panel gaps, and major section margins. Components should use the same spacing scale for padding and gaps instead of unrelated fixed values.

The Compact profile may stack regions, shorten header dimensions, use a static sidebar layout, and switch navigation to a two-column or vertical model. The Medium profile may condense the sidebar and move large panels from one-column to a sparse multi-column layout. The Wide profile may expand the sidebar and gutters and use the full named grid.

## Static viewport profiles

Application viewport profiles `MUST` be declared by static CSS media queries. They `MUST NOT` be selected by JavaScript viewport measurement or runtime JavaScript width checks.

```css
@media (width < 40rem) {
  .app-shell {
    grid-template:
      "header" auto
      "sidebar" auto
      "main" 1fr
      / 1fr;
  }
}

@media (40rem <= width < 72rem) {
  :root {
    --sidebar-width: 13rem;
  }
}

@media (width >= 72rem) {
  :root {
    --sidebar-width: 17rem;
  }
}
```

A profile `MUST` remain complete: it should define shell, content, navigation, and fallback behavior without requiring JavaScript. Overlapping or missing viewport intervals are not permitted.

## Relationship to table container profiles

The application profile and table container profile solve different problems:

* application profile: viewport shell, navigation, page gutters, headings, and dashboard layout;
* table profile: table-container available width, visible columns, table padding, and table-specific controls.

The table host `MUST` remain independent from the global viewport profile. The tracks table uses Container Queries at `40rem` and `72rem` because its available table width may differ from the browser viewport. It must not infer those boundaries from `window.innerWidth`, `ResizeObserver`, or viewport media state.

## Acceptance criteria

1. The application declares named Compact, Medium, and Wide viewport boundaries.
2. The boundaries are non-overlapping and cover all supported viewport widths.
3. Typography roles use semantic `clamp()` custom properties.
4. Major spacing and shell dimensions use semantic `clamp()` custom properties.
5. Component padding and gaps reuse the shared scale instead of unrelated values.
6. Static media queries implement the three application profiles.
7. JavaScript does not measure width or choose a responsive profile.
8. The application remains readable at 375px, 1050px, and 1850px.
9. Browser zoom and increased text size do not remove essential controls or create viewport overflow.
10. The table container profile remains independent from the application viewport profile.
