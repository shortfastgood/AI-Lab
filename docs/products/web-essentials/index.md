---
okf_version: "0.3"
title: Web Essentials
description: Build dynamic web pages primarily with native CSS Grid, Container Queries, :has(), Cascade Layers, and CSS custom properties before adding custom code.
---
# Web Essentials

Adopt a **Native Platform First** mindset instead of a JavaScript-first mindset: reach the goal with HTML first, CSS second, and the minimum necessary JavaScript only when the platform cannot provide the behavior directly. Use AI to help turn that strategy into reviewed HTML, CSS, and JavaScript artifacts, not to introduce runtime AI or replace native browser capabilities.

Build dynamic web pages primarily with browser-native HTML and CSS features before adding custom code.

The product overview prioritizes:

* **CSS Grid** for two-dimensional page and component layouts.
* **Container Queries** for components that adapt to the size of their container.
* **`:has()`** for state and relationship-based styling within the CSS scope.
* **Cascade Layers** to organize style precedence and keep overrides predictable.
* **CSS custom properties** for reusable design tokens and runtime theme values.

## Concepts

* [Design Tokens and Architecture](design-tokens-and-architecture.md) - Design token organization and Cascade Layer precedence for maintainable pure-CSS pages.
* [Responsive Dimensions and Typography](responsive-dimensions-and-typography.md) - Three application viewport profiles with clamp-based type, spacing, and shell dimensions.
* [Dynamic Content Handling](dynamic-content-handling.md) - Native local-page navigation with optional same-origin partial updates and browser-managed caching for served pages.
* [Responsive Table Architecture](table-architecture.md) - Static table variants with local JSON validation, in-memory data, and native file operations.
* [Responsive Table Specifications](table-specs.md) - Requirements for table variants, static profiles, local data validation, and Load/Save/Clear.

## Table instances

* [Tracks Table Configuration](tracks-table.json) - Draft profile, column, filter, details, paging, and artifact configuration for the tracks table.
* [Tracks Table Instructions](tracks-instructions.md) - Table-specific authoring prompt and procedure for applying the tracks configuration.

