# Product Update Log

## 2026-12-17
* **Balanced heading text wrapping**: Set `text-wrap: balance` as the shared `base`-layer default for `h1`, `h2`, and `h3` in Small Tracks and documented it as a document-level heading rule that leaves other text wrapping unchanged.
* **Adopted accent-color for native controls**: Set `accent-color` once on `:root` with `--color-accent` while retaining the same token for custom application elements such as SVG accents. Native controls inherit the document accent without a conditional selector or browser-managed internal restyling.

## 2026-12-14
* **Added responsive dimensions and typography**: Created the application-wide Compact, Medium, and Wide viewport-scale concept, separated it from table Container Query profiles, and applied shared `clamp()` typography and spacing tokens to Small Tracks and the Tracks table.

## 2026-12-12
* **Standardized application modal dialogs**: Moved the semitransparent backdrop and approximately one-second CSS opening/closing transition to shared Small Tracks component CSS. Filter, details, validation/error, and overwrite dialogs now inherit the same behavior with reduced-motion support.
* **Expanded Tracks record details**: Changed the modal details list to include every configured data and context field, retained the underlying page through a translucent backdrop, and specified an approximately one-second CSS transition with reduced-motion support.

## 2026-12-11
* **Completed Tracks filters**: Added Article Number prefix search; numeric Length MM, Angle, and Secondary Angle filters with 2-second debounce; and a Material Code `All`/`C`/`K`/`M` enumeration. Kept the hidden-filter trigger active through Medium and synchronized the configuration, HTML, runtime, instructions, and review checklist.
* **Used degree symbols in table labels**: Replaced the user-facing words `Degree` and `Degrees` with the degree sign in Tracks labels, dynamic accessible text, instructions, and shared formatting requirements while preserving `angle_degrees` data identifiers.
* **Refined Tracks Load rules**: Defined Manufacturer / Article Number as the unique record identity, made Manufacturer, Scale, Article Number, Section Type, and Length mandatory, defaulted omitted angles to zero, allowed empty material codes, and changed additional Loads to atomic additive merges with last-loaded-wins duplicate handling.
* **Adapted tracks catalogue format**: Updated the Web Essentials table contract, tracks configuration, generated table, and Small Tracks runtime for catalogue envelopes. Load expands data rows with manufacturer/scale; Save writes one `<manufacturer>-<scale>.json` catalogue per group to a chosen directory with overwrite confirmation.

## 2026-12-10
* **Generated tracks table**: Applied the Web Essentials tracks configuration and instructions to the Small Tracks page with a static 25-row table, local JSON validator, in-memory Load/Save/Clear flow, responsive profiles, sorting, filters, and modal details.
* **Confirmed tracks page size**: Set the Tracks table `pageSize` to 25 for generation and marked the value as designer-confirmed.
* **Applied heritage palette**: Replaced the Small Tracks blue-green color system with a heritage-inspired warm paper, charcoal-sage, terracotta, and olive palette in the application tokens and SVG accents. Added explicit on-brand, focus, control-border, state tokens, synchronized table-design documentation, and verified WCAG AA light/dark contrast pairs.
* **Added table visual design contract**: Defined an application-styled `design` configuration with a shared spreadsheet-like baseline, then specified the Small Tracks header/odd/even palette, borderless zebra rows, and measured light/dark WCAG contrast for tracks.

## 2026-12-08
* **Added in-memory table file operations**: Updated the shared table architecture, specifications, component guidance, tracks configuration, and tracks instructions so Load/Save/Clear use local browser memory and native file dialogs. The copied `<table-name>-table.json` now validates user-selected JSON files; multi-file loads are atomic and errors use a modal dialog.

## 2026-12-06
* **Added hidden-column details dialog**: Updated table architecture/specifications and tracks instructions with a scrollable modal details list, Previous/Next record navigation, Close placement, and first/last boundary disabling.
* **Simplified hidden-filter dialog**: Changed the modal to show every configured filter; Apply commits visible and hidden values, while Cancel restores the complete filter snapshot.
* **Added hidden-filter dialog**: Updated table architecture/specifications and tracks instructions so hidden filterable columns move to a modal dialog opened by an `Action`-cell `filters` button, with Apply/Cancel and scrollable list behavior.
* **Defined text prefix filters**: Updated the table architecture/specifications so free text filters use case-insensitive prefix matching after every accepted character while enumerated filters remain dropdown-based.
* **Added table filter behavior**: Updated shared table architecture/specifications and tracks configuration with text, numeric, and enumerated filter modes, 2-second numeric debounce, text reentrancy protection, invalid red borders, and ordered dropdown options.
* **Added table sorting**: Updated shared table architecture/specifications and tracks instance instructions with clickable data-column labels, ascending/descending reversal, text/numeric comparison, paging order, and a non-sortable `Action` heading.
* **Specified table header and empty state**: Updated shared table architecture/specifications and the tracks configuration/instructions for a labels row, a filter row, a final `Action` column, an empty 3-line result state, and a designer-confirmed page size of at least 10.
* **Defined Native Platform First**: Updated [Web Essentials](index.md) so the bundle overview shifts the developer mindset from JavaScript-first to HTML and CSS native-platform-first, with AI supporting reviewed implementation artifacts.

## 2026-12-05
* **Defined progressive content strategy**: Expanded [Dynamic Content Handling](dynamic-content-handling.md) with the HTML-first, CSS-second, minimum-JavaScript-last implementation sequence.

## 2026-12-04
* **Documented modern CSS colors**: Added the second chapter of [Design Tokens and Architecture](design-tokens-and-architecture.md) describing `color()`, `lch()`, `lab()`, `oklch()`, `oklab()`, fallback behavior, and perceptual color advantages.

## 2026-12-02
* **Separated table instance design**: Refined the shared table architecture, specifications, and navigation/component integration for multiple variants and added [Tracks Table Configuration](tracks-table.json) plus [Tracks Table Instructions](tracks-instructions.md).
* **Documented component integration**: Updated [Design Tokens and Architecture](design-tokens-and-architecture.md) with the paired architecture/specification contract, local HTML, CSS, and JavaScript files, `components` layer rules, and design-configuration prompt guidance.
* **Renamed table concepts**: Renamed the responsive table concepts from `tables-*` to `table-*` and updated incoming links without creating additional concept files.
* **Standardized page introductions**: Updated [Design Tokens and Architecture](design-tokens-and-architecture.md) to define a shared `intro-section` at the start of every main-content area and assign `.intro-row` to the `layout` layer.
* **Preserved sidebar state**: Updated [Design Tokens and Architecture](design-tokens-and-architecture.md) and [Dynamic Content Handling](dynamic-content-handling.md) so complete-document navigation preserves the compact or extended shell state in browser-local storage, without remote runtime dependencies.
* **Applied local page navigation**: Confirmed the canonical Small Tracks menu and complete-document filenames by applying the `file:` implementation without HTTP(S) enhancement.
* **Defined shared maintenance workflow**: Updated [Dynamic Content Handling](dynamic-content-handling.md) so the wiki governs broad changes and AI assists with reviewed, page-to-page synchronization of shared or affected details.

## 2026-12-01
* **Added dynamic content draft**: Added [Dynamic Content Handling](dynamic-content-handling.md) for complete local-file navigation, progressive HTTP(S) content replacement, minimal JavaScript, and browser-managed caching.

## 2026-11-29
* **Documented base layer**: Added the `base` layer chapter to [Design Tokens and Architecture](design-tokens-and-architecture.md), describing document defaults, interactions, focus visibility, and layer boundaries.

## 2026-11-28
* **Aligned track table architecture**: Updated [Responsive Table Architecture](table-architecture.md) to use the complete Märklin C-track record schema, with a 10-field profile matrix, static CSS, value formatting, and matching row details.

## 2026-11-26
* **Added sidebar pattern**: Added the `Collapsible Sidebar via :has()` chapter to [Design Tokens and Architecture](design-tokens-and-architecture.md).
* **Documented reset layer**: Added the second chapter to [Design Tokens and Architecture](design-tokens-and-architecture.md), explaining each Small Tracks reset rule and why the initialization is deliberately limited.
* **Documented layer initialization**: Added a first chapter to [Design Tokens and Architecture](design-tokens-and-architecture.md) describing the Small Tracks Cascade Layer order and the reasons for its DOM-ready JavaScript initialization.

## 2026-11-25
* **Added table generation contract**: Added authoring-time column configuration JSON and an AI prompt template to [Responsive Table Architecture](table-architecture.md) and [Responsive Table Specifications](table-specs.md). Runtime code does not interpret the configuration, and static profiles retain fluid CSS behavior.
* **Revised responsive table model**: Replaced generic automatic column collapse with static, table-specific Container Query profiles in [Responsive Table Architecture](table-architecture.md) and [Responsive Table Specifications](table-specs.md). Defined a three-profile draft baseline and separated reusable behavior from AI-assisted per-table authoring.

## 2026-11-24
* **Defined action column label**: Set the responsive table icon-column label to `Action` in [Responsive Table Architecture](table-architecture.md) and [Responsive Table Specifications](table-specs.md).
* **Defined measurement units**: Limited uppercase measurement-unit labels to `mm`, `cm`, `dm`, and `m` in [Responsive Table Architecture](table-architecture.md) and [Responsive Table Specifications](table-specs.md).
* **Added unit label rule**: Updated [Responsive Table Architecture](table-architecture.md) and [Responsive Table Specifications](table-specs.md) so recognized measurement units such as `mm` and `cm` are rendered as `MM` and `CM`.
* **Simplified table JSON contract**: Aligned [Responsive Table Architecture](table-architecture.md) and [Responsive Table Specifications](table-specs.md) with flat JSON record objects and labels derived from property names.
* **Translated table concepts**: Formulated [Responsive Table Architecture](table-architecture.md) and [Responsive Table Specifications](table-specs.md) in English.
* **Updated responsive tables**: Added ordered JSON fields, per-column filtering, configurable page size, paging behavior, and acceptance criteria to [Responsive Table Architecture](table-architecture.md) and [Responsive Table Specifications](table-specs.md).
* **Added drafts**: Added [Responsive Table Architecture](table-architecture.md) and [Responsive Table Specifications](table-specs.md) for adaptive tables with hidden-column detail access and optional incremental loading.

## 2026-11-22
* **Added section**: Added the `CSS Grid grid-template-areas` application-shell section to [Design Tokens and Architecture](design-tokens-and-architecture.md).
* **Added example**: Added the Cascade Layer and CSS custom-property architecture example to [Design Tokens and Architecture](design-tokens-and-architecture.md).
* **Added concept**: Added [Design Tokens and Architecture](design-tokens-and-architecture.md) for design token organization and Cascade Layer precedence.
* **Updated overview**: Defined native CSS Grid, Container Queries, `:has()`, Cascade Layers, and CSS custom properties as the primary implementation approach in [Web Essentials](index.md).
