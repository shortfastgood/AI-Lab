---
type: Component Instructions
title: Tracks Table Instructions
description: Apply the tracks-table design configuration as reviewed local static HTML, CSS, and JavaScript.
status: draft
resource: /tracks-table.json
sources:
  - id: maerklin-c-track-data
    resource: https://github.com/shortfastgood/Hobby-Railway/blob/8157bb9251901aefccb17f79ead19f8b56d38d89/data/tracks/maerklin-c-tracks.json
    title: Märklin C-track data example
    last_modified: "2026-11-28"
---
# Tracks Table Instructions

These instructions apply only to the tracks table. Shared rules and alternatives remain in [Responsive Table Architecture](table-architecture.md) and [Responsive Table Specifications](table-specs.md). The instance design is [tracks-table.json](tracks-table.json); do not copy it into either shared document.

The referenced Märklin data identifies the representative record source and field model.[^maerklin-c-track-data] It is provenance for authoring, not a runtime URL. The delivered file-based application must use an approved local copy or embedded static records.

## Authoring inputs

Use:

* `tracks-table.json`;
* the shared table architecture and specifications;
* the existing `tracks.html` page;
* the shared `styles.css` and `app.js`;
* the approved complete set of local runtime records.

If the complete approved records are not available, report that blocker. Do not fetch the provenance URL from the browser and do not complete missing values from assumptions.

## Generated artifacts

Apply the table after the `intro-section` in `tracks.html` and generate:

```text
tracks-table-styles.css
tracks-table-code.js
```

Load `tracks-table-styles.css` after `styles.css`. Load `tracks-table-code.js` after shared `app.js` with `defer`. Do not require either design file at runtime.

## Track-specific design

The JSON configuration is authoritative for:

* the 10 configured fields and their order;
* the `article_number` record identifier;
* Compact, Medium, and Wide profile boundaries;
* visible columns in each profile;
* per-profile column widths and text behavior;
* the `section_type` search filter;
* the native details popover;
* `pageSize: 20`;
* client-side paging;
* the `humanize-identifier` formatters.

Treat the profile widths, page size, and popover choice as draft choices for this table. Revise them in `tracks-table.json`, regenerate the static artifacts, and update the review results when a different choice is approved.

## HTML procedure

1. Add one `tracks-table-region` section after the intro.
2. Keep the table caption and region heading descriptive.
3. Generate the 10 column headings in configuration order.
4. Use the configured `column--*` class on matching heading and body cells.
5. Add the Section Type search control and a reset control.
6. Add previous, page-status, and next controls for paging.
7. Add one keyboard-accessible details action when the active profile hides fields.
8. Render every configured field in configuration order inside the details description list.

## CSS procedure

1. Scope every selector to `.tracks-table-region` or `.tracks-table`.
2. Declare the named `tracks-table` inline-size container.
3. Keep the Compact column map as the base state.
4. Add static `40rem` and `72rem` Container Queries from the configuration.
5. Place table base, instance, and details rules in nested `components` layers.
6. Use the configured widths and wrapping behavior.
7. Keep the `Actions` column visible in Compact and Medium because fields are hidden there.
8. Hide `Actions` in Wide because every configured field is visible.

Do not add JavaScript width measurement or runtime Container Query generation.

## JavaScript procedure

The script must:

* validate every runtime record against all configured fields;
* preserve `article_number` as row identity;
* embed or receive the approved records through a local static initialization path;
* render rows, details, filters, and pages;
* apply the Section Type filter with case-insensitive contains matching;
* reset to page 1 after a filter change;
* show at most 20 records per page;
* announce result, error, and page status;
* restore focus after closing details.

The script must not:

* fetch `tracks-table.json`;
* fetch the provenance URL;
* infer responsive columns;
* introduce a framework;
* replace valid displayed data after an invalid update.

## Authoring prompt

```text
Create the Tracks table implementation for Small Tracks.

Read tracks-table.json as the authoritative tracks design.
Read table-architecture.md and table-specs.md as the shared contract.
Use an approved complete local record set; the representative record in the
configuration is for validation, not a replacement for the complete data.

Generate only:
1. The tracks table HTML block to insert in tracks.html after the intro.
2. tracks-table-styles.css.
3. tracks-table-code.js.
4. A test report for every configured profile boundary and interaction.

Requirements:
- Preserve the configured 10-column order and article_number identity.
- Implement Compact, Medium, and Wide as static Container Queries.
- Add only the configured Section Type search filter.
- Use a native popover for row details.
- Use client-side paging with pageSize 20.
- Keep numeric alignment and configured text behavior.
- Load all generated assets through local relative paths.
- Embed or initialize approved records locally; never fetch the JSON design
  or the provenance URL at runtime.
- Do not use runtime width measurement, ResizeObserver, dynamic Container
  Queries, a framework, or runtime AI.
- Report missing approved records or page-container information as a blocker.
- Review all generated output against table-specs.md before applying it.
```

## Review checklist

Test:

* immediately below and at `40rem`;
* immediately below and at `72rem`;
* Compact visibility: Article Number and Actions;
* Medium visibility: the first five fields and Actions;
* Wide visibility: all 10 fields and no Actions column;
* the longest representative value in every visible field;
* 20-row paging, the final partial page, and an empty result;
* invalid records with a missing configured field;
* keyboard opening and closing of the details popover;
* focus restoration, zoom, and increased text size;
* no HTTP or external resource request while opened through `file:`.

[^maerklin-c-track-data]: Märklin C-track data example at commit `8157bb9251901aefccb17f79ead19f8b56d38d89`, observed 2026-11-28.
