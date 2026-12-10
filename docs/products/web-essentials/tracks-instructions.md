---
type: Component Instructions
title: Tracks Table Instructions
description: Apply the tracks-table design and runtime-validation configuration as reviewed local assets.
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

The referenced Märklin data identifies the representative record source and field model.[^maerklin-c-track-data] It is provenance for authoring, not a runtime URL. Runtime records come from JSON files selected by the user and are held in browser memory.

## Authoring inputs

Use:

* `tracks-table.json`;
* the shared table architecture and specifications;
* the existing `tracks.html` page;
* the shared `styles.css` and `app.js`;
* representative JSON data files for authoring and validation tests.

Runtime records are selected by the user. Do not fetch the provenance URL from the browser and do not complete missing values from assumptions.

## Generated artifacts

Apply the table after the `intro-section` in `tracks.html` and generate:

```text
tracks-table.json
tracks-table-styles.css
tracks-table-code.js
```

Copy `tracks-table.json` beside `tracks.html`, the stylesheet, and the script. The script reads the local JSON as its validation contract. Under HTTP(S), it can read the copied file once. Under `file:`, generate an exact embedded JSON snapshot in the HTML from the copied file.

Load `tracks-table-styles.css` after `styles.css`. Load `tracks-table-code.js` after shared `app.js` with `defer`.

## Small Tracks visual design

The tracks table is a page-specific override of the shared MS Excel-like baseline. It reuses the existing Small Tracks tokens and does not introduce unrelated colors.

Use these three background colors:

* Header: `light-dark(var(--color-brand-light), var(--color-brand-dark))`
* Odd row: `var(--color-bg-surface)`
* Even row: `var(--color-bg-subtle)`

Use `var(--color-text-primary)` as the default text and control color. Do not add horizontal row borders or cell gridlines. Use background alternation, spacing, and the application panel surface to separate records.

The approved pairs use the following WCAG normal-text contrast measurements:

| Theme | Header | Odd row | Even row |
| --- | ---: | ---: | ---: |
| Light | `15.46:1` | `17.85:1` | `16.30:1` |
| Dark | `7.82:1` | `13.98:1` | `9.90:1` |

Each ratio exceeds the WCAG 2.2 AA `4.5:1` normal-text threshold. Recalculate the values if any source token changes. These results cover only the selected foreground/background pairs; the table still requires focus, control-boundary, semantic, keyboard, and zoom review.

```css
@layer components.table-instance {
  .tracks-table-region {
    --tracks-table-header-background:
      light-dark(var(--color-brand-light), var(--color-brand-dark));
    --tracks-table-row-odd-background: var(--color-bg-surface);
    --tracks-table-row-even-background: var(--color-bg-subtle);
    --tracks-table-text: var(--color-text-primary);
  }

  .tracks-table {
    border: 0;
    color: var(--tracks-table-text);
  }

  .tracks-table th,
  .tracks-table td {
    border: 0;
  }

  .tracks-table thead tr {
    background: var(--tracks-table-header-background);
  }

  .tracks-table thead button {
    color: inherit;
  }

  .tracks-table tbody tr:nth-child(odd) {
    background: var(--tracks-table-row-odd-background);
  }

  .tracks-table tbody tr:nth-child(even) {
    background: var(--tracks-table-row-even-background);
  }
}
```

## Track-specific design

The JSON configuration is authoritative for:

* the 10 configured fields and their order;
* the `article_number` record identifier;
* Compact, Medium, and Wide profile boundaries;
* visible columns in each profile;
* per-profile column widths and text behavior;
* the enumerated `section_type` text filter;
* the hidden-filter dialog with `filters`, `Apply`, and `Cancel`; it lists every configured filter;
* the client-side alphabetical/numerical sort behavior;
* `Action` as the final non-sortable column;
* the modal details dialog with vertical scrolling, Previous, Next, and Close;
* the `small-tracks-zebra` visual design and its light/dark contrast measurements;
* user-selected multi-file JSON loading;
* one browser-memory record list;
* atomic validation and replacement;
* full-list JSON saving and data clearing;
* `pageSize: 20`;
* client-side paging;
* the `humanize-identifier` formatters.

Treat the profile widths, page size, and details-dialog choice as draft choices for this table. Revise them in `tracks-table.json`, regenerate the static artifacts, and update the review results when a different choice is approved.

## HTML procedure

1. Add one `tracks-table-region` section after the intro.
2. Keep the table caption and region heading descriptive.
3. Generate the first `<thead>` row with the 10 data-column labels in configuration order.
4. Render each data-column label as a native sort button.
5. Use static text, not a button, for the final `Action` heading.
6. Generate the second `<thead>` row with a Section Type `<select>` filter below its data column.
7. Put the `Load`, `Save`, and `Clear` table-wide buttons in the second row of the `Action` column.
8. In Compact or another profile that hides filterable columns, replace hidden controls with one `filters` button in the second row of `Action`.
9. Open a modal `<dialog>` from the `filters` button.
10. List every configured filter as a vertical label/control row, including filters already visible in the header.
11. Give the filter list a maximum block size and `overflow-y: auto` when it may exceed the viewport.
12. Add `Apply` and `Cancel` after the filter list.
13. Use the configured `column--*` class on matching heading and body cells.
14. When no records match, add exactly one `<tbody>` row containing empty cells for all configured columns.
15. When records exist, add a data row for each record in the current page.
16. Add previous, page-status, and next controls for paging.
17. Add one keyboard-accessible details action in each row's `Action` cell when the active profile hides fields.
18. Open hidden fields in a modal details dialog with a vertical, scrollable label/value list.
19. Put Previous and Next on the left and Close on the lower right of the dialog footer.
20. Disable Previous for the first record and Next for the last record.
21. Update the dialog title and field list when previous or next loads another record.

## CSS procedure

1. Scope every selector to `.tracks-table-region` or `.tracks-table`.
2. Declare the named `tracks-table` inline-size container.
3. Keep the Compact column map as the base state.
4. Add static `40rem` and `72rem` Container Queries from the configuration.
5. Place table base, instance, and details rules in nested `components` layers.
6. Use the configured widths and wrapping behavior.
7. Reuse `--color-brand-light`, `--color-brand-dark`, `--color-bg-surface`, `--color-bg-subtle`, and `--color-text-primary`; do not define unrelated literal colors.
8. Give both header rows the header background.
9. Give body rows the odd/even backgrounds and remove horizontal and vertical cell borders.
10. Keep controls and header sort buttons readable on the header background through inherited primary text.
11. Keep the `Action` column visible in every profile because it contains Load, Save, Clear, and the contextual `filters` action.
12. Render row details only in the `Action` data cell of Compact and Medium because those profiles hide fields.
13. Leave row-level `Action` cells empty in Wide; the second header row keeps the table-wide actions visible.
14. Test the hidden-filter dialog in Compact and Medium and restore hidden filters to the header when the column becomes visible.
15. Test details-dialog scrolling and the Previous/Next boundary states.

Do not add JavaScript width measurement or runtime Container Query generation.

## JavaScript procedure

The script must:

* read `tracks-table.json` or its exact generated `file:` snapshot once during initialization;
* start with an empty in-memory `records` list;
* open a native multiple-file JSON chooser from `Load`;
* validate every selected file and every record before committing any data;
* consolidate the selected arrays into one list and reject duplicate `article_number` values;
* replace the in-memory list atomically only after the complete batch succeeds;
* keep the current valid list unchanged after a failed load;
* save the complete in-memory list as a JSON array through a native save dialog or download fallback;
* clear memory, rows, paging state, and open details from `Clear`;
* show file, parse, validation, and save failures in the modal error dialog;
* validate every runtime record against all configured fields;
* preserve `article_number` as row identity;
* render rows, details, filters, and pages;
* apply exact case-insensitive matching for the Section Type enumeration;
* sort text fields alphabetically and numeric fields numerically;
* reverse the active sort field when its heading button is repeated;
* apply filters and sorting before paging;
* preserve sort field and direction while changing pages;
* reset to page 1 when sort field or direction changes;
* reset to page 1 after a filter change;
* show at most the designer-confirmed `pageSize` records per page;
* keep `pageSize` fixed at the designer-confirmed value;
* announce result, error, and page status;
* restore focus after closing details.
* navigate previous/next records in the active filtered and sorted record set;
* keep details content in a vertically scrollable modal list;
* close details and restore focus to the originating action.

The script must not:

* use `tracks-table.json` to generate or change HTML profiles, CSS, or Container Queries;
* fetch the provenance URL;
* read selected files through a server;
* infer responsive columns;
* introduce a framework;
* replace valid displayed data after an invalid update.

## Authoring prompt

```text
Create the Tracks table implementation for Small Tracks.

Read tracks-table.json as the authoritative tracks design.
Read table-architecture.md and table-specs.md as the shared contract.
Use representative local JSON files only for validation tests. Runtime records
must come from one or more files selected by the user.

Generate only:
1. The copied runtime validator `tracks-table.json`.
2. The tracks table HTML block to insert in tracks.html after the intro.
3. tracks-table-styles.css.
4. tracks-table-code.js.
5. A test report for every configured profile boundary and interaction.

Requirements:
- Preserve the configured 10-column order and article_number identity.
- Before implementation, ask the designer for the maximum number of data rows per page.
- Propose 20 only as a draft. Reject every value below 10 and continue only after
  the designer confirms a value of at least 10.
- Render the first header row as labels and the second header row as filters.
- Render every data-column label as a native sort button; keep Action static.
- Sort text fields alphabetically and numeric fields numerically.
- Reverse direction on repeated activation of the active sort button.
- Apply sorting after filtering and before client-side paging.
- Put Load, Save, and Clear table-wide buttons in the second row of the Action column.
- Put a filters button in Action when the active profile hides filterable columns.
- Open all configured filters in a modal dialog with a scrollable vertical list.
- Apply commits every dialog value, visible or hidden; Cancel restores every active filter value.
- When no records match, render one third-line tbody row with empty cells.
- Implement Compact, Medium, and Wide as static Container Queries.
- Add only the configured Section Type enumeration filter.
- Sort all Section Type dropdown options alphabetically.
- Keep Section Type as an enumerated select filter; do not turn it into free text.
- If a future tracks field uses a free text filter, match case-insensitive prefixes after every accepted character.
- Do not search from a numeric filter until it has been unchanged for at least two seconds.
- Do not launch text or numeric searches concurrently; guard text updates and debounce numeric updates.
- Keep the last valid numeric result visible for an illegal value and mark the control invalid with a red border.
- Use a native modal `<dialog>` for row details.
- Show hidden fields in a vertical, scrollable label/value list.
- Put Previous and Next on the left and Close at the lower right.
- Disable Previous at the first record and Next at the last record.
- Use client-side paging with the confirmed `pageSize` value.
- Keep numeric alignment and configured text behavior.
- Use the configured Small Tracks zebra palette for headers, odd rows, and even rows.
- Remove all horizontal row borders and vertical cell borders from the tracks table.
- Make header buttons inherit the approved primary text color.
- Recalculate and report contrast if any referenced Small Tracks color token changes.
- Copy tracks-table.json beside the page and use it once as the runtime validator.
- Under file:, embed an exact generated snapshot of tracks-table.json.
- Let Load choose multiple JSON files, validate all of them, and commit one merged list atomically.
- Reject duplicate article_number values unless the reviewed design changes the merge policy.
- Save all in-memory records, not only the filtered or paged view.
- Clear memory, rows, details, and paging state without modifying source files.
- Show load, save, parse, and validation errors in a human-readable modal dialog.
- Load all generated assets through local relative paths.
- Never fetch the provenance URL at runtime.
- Do not use runtime width measurement, ResizeObserver, dynamic Container
  Queries, a framework, or runtime AI.
- Report missing page-container or validation-contract information as a blocker.
- Review all generated output against table-specs.md before applying it.
```

## Review checklist

Test:

* immediately below and at `40rem`;
* immediately below and at `72rem`;
* Compact visibility: Article Number and Action;
* Medium visibility: the first five fields and Action;
* Wide visibility: all 10 fields and the Action column;
* normal-text contrast for header, odd, and even backgrounds in both light and dark themes;
* no horizontal or vertical cell borders;
* the longest representative value in every visible field;
* 20-row paging, the final partial page, and an empty result;
* Load of one valid JSON file and of several valid JSON files;
* Load rollback after one selected file fails validation;
* duplicate `article_number` rejection;
* Save output as one complete JSON array independent of filters and page;
* Clear of table rows, in-memory records, details, and page state;
* configuration load in HTTP(S) and the exact generated snapshot under `file:`;
* invalid records with a missing configured field or wrong type;
* readable error dialog for file, parse, validation, configuration, and Save failures;
* keyboard opening and closing of the hidden-column details dialog;
* scrollbar visibility and scroll access when details content exceeds the viewport;
* Previous and Next boundary disabling at the first and last record;
* focus restoration, zoom, and increased text size;
* no HTTP or external resource request while opened through `file:`.

[^maerklin-c-track-data]: Märklin C-track data example at commit `8157bb9251901aefccb17f79ead19f8b56d38d89`, observed 2026-11-28.
