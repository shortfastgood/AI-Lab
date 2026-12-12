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

The referenced Märklin file identifies the representative catalogue envelope and field model.[^maerklin-c-track-data] It is provenance for authoring, not a runtime URL. Runtime catalogue files come from user selection and are held in browser memory.

## Authoring inputs

Use:

* `tracks-table.json`;
* the shared table architecture and specifications;
* the existing `tracks.html` page;
* the shared `styles.css` and `app.js`;
* representative catalogue-envelope JSON files for authoring and validation tests.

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

* Header: `var(--color-brand-light)`
* Odd row: `var(--color-bg-surface)`
* Even row: `var(--color-bg-subtle)`

Use `var(--color-text-primary)` as the default text and control color. Do not add horizontal row borders or cell gridlines. Use background alternation, spacing, and the application panel surface to separate records.

The approved pairs use the following WCAG normal-text contrast measurements:

| Theme | Header | Odd row | Even row |
| --- | ---: | ---: | ---: |
| Light | `10.46:1` | `12.02:1` | `10.89:1` |
| Dark | `11.63:1` | `14.17:1` | `11.28:1` |

Each ratio exceeds the WCAG 2.2 AA `4.5:1` normal-text threshold. Recalculate the values if any source token changes. These results cover only the selected foreground/background pairs; the table still requires focus, control-boundary, semantic, keyboard, and zoom review.

```css
@layer components.table-instance {
  .tracks-table-region {
    --tracks-table-header-background: var(--color-brand-light);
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

* six fields from each component `data` object, followed by `scale` and `manufacturer`;
* the `article_number` record identifier;
* Compact, Medium, and Wide profile boundaries;
* visible columns in each profile;
* per-profile column widths and text behavior;
* the Article Number case-insensitive prefix filter;
* the Section Type and Material Code enumerations;
* exact numeric filters for Length MM, Angle &deg;, and Secondary Angle &deg;;
* the hidden-filter dialog with `filters`, `Apply`, and `Cancel`; it lists every configured filter;
* the client-side alphabetical/numerical sort behavior;
* `Action` as the final non-sortable column;
* the modal details dialog with all configured data and context fields, Manufacturer / Article Number identity, vertical scrolling, a translucent page backdrop, a one-second CSS transition, Previous, Next, and Close;
* the application-wide modal standard shared by filter, details, validation/error, and overwrite dialogs;
* the `small-tracks-zebra` visual design and its light/dark contrast measurements;
* user-selected multi-file JSON loading;
* one browser-memory record list;
* atomic validation and additive merge;
* grouped catalogue saving by manufacturer and scale;
* last-loaded-wins replacement by Manufacturer and Article Number;
* `pageSize: 25` (confirmed by the designer on 2026-12-10);
* client-side paging;
* the `humanize-identifier` formatters.

Treat the profile widths and details-dialog choice as draft choices. The page size is confirmed at 25. Revise approved values in `tracks-table.json`, regenerate the static artifacts, and update the review results.

Each input file is one catalogue envelope with `version`, `manufacturer`, `target`, and `data`. The table expands `data` into six component columns and appends `Scale` and `Manufacturer`. Manufacturer, Scale, Article Number, Section Type, and Length MM are required. Missing Angle &deg; or Secondary Angle &deg; use `0`; missing or empty Material Code uses `""`.

The record identity is the tuple Manufacturer / Article Number. Scale is display and catalogue-group context, not identity. Load merges each valid selected batch into the existing browser-memory list and applies the files in order. If the same Manufacturer / Article Number appears more than once, the last loaded record replaces the earlier record without discarding unrelated records.

Save reverses the view: it groups rows by manufacturer and scale, restores the target metadata, and writes the six normalized component fields into each group's `data` array.

## Track filters

The Tracks table has six configured filters in column order:

| Field | Control | Matching |
| --- | --- | --- |
| Article Number | `<input type="search">` | Case-insensitive prefix |
| Section Type | `<select>` | Exact enumeration with `All` |
| Length MM | `<input type="number" step="any">` | Exact number after a 2-second pause |
| Angle &deg; | `<input type="number" step="any">` | Exact number after a 2-second pause |
| Secondary Angle &deg; | `<input type="number" step="any">` | Exact number after a 2-second pause |
| Material Code | `<select>` | Exact enumeration: `All`, `C`, `K`, `M` |

The inline filter row uses these native controls when its column is visible. The filters dialog contains all six controls when any filterable column is hidden by the active profile. In Medium, Article Number, Section Type, and the three measurement controls are inline while Material Code remains in the dialog; the `filters` action therefore remains visible until the Wide profile.

## HTML procedure

1. Add one `tracks-table-region` section after the intro.
2. Keep the table caption and region heading descriptive.
3. Generate the first `<thead>` row with the six data fields, then `Scale`, `Manufacturer`, and `Action`.
4. Render each data-column label as a native sort button.
5. Use static text, not a button, for the final `Action` heading.
6. Generate the second `<thead>` row with the six configured filters: an Article Number search, Section Type and Material Code selects, and number inputs for Length MM, Angle &deg;, and Secondary Angle &deg;.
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
18. Open a modal details dialog with every configured data and context field in configuration order as a vertical, scrollable label/value list. Do not omit fields already visible in the active profile.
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
16. Keep the underlying page visible through a translucent backdrop; never use an opaque black backdrop.
17. Transition every application modal dialog and backdrop for approximately one second in both opening and closing, with CSS only and a reduced-motion override.

Do not add JavaScript width measurement or runtime Container Query generation.

## JavaScript procedure

The script must:

* read `tracks-table.json` or its exact generated `file:` snapshot once during initialization;
* start with an empty in-memory `records` list;
* open a native multiple-file JSON chooser from `Load`;
* validate each selected catalogue envelope and every component before committing data;
* require Manufacturer, Scale, Article Number, Section Type, and Length MM;
* normalize missing angle fields to `0`;
* normalize missing Material Code to an empty string and accept an explicitly empty Material Code;
* retain one version/manufacturer/target metadata set per manufacturer and scale;
* reject conflicting metadata for files that belong to the same manufacturer/scale group;
* copy manufacturer and target `scale` into every display row;
* merge selected catalogue `data` arrays into the existing list by Manufacturer / Article Number;
* replace an earlier duplicate with the last record loaded in file and array order;
* commit the merged in-memory list atomically only after the complete batch succeeds;
* keep the current valid list unchanged after a failed load;
* group records by manufacturer and scale for Save;
* rebuild each output catalogue envelope with version, manufacturer, target, and data;
* write `<manufacturer>-<scale>.json` into one user-selected directory;
* ask once for permission to overwrite any generated filenames already in that directory;
* clear memory, rows, paging state, and open details from `Clear`;
* show file, parse, validation, and save failures in the modal error dialog;
* validate every runtime component against the configured required fields, defaults, and allowed values;
* preserve row identity from manufacturer and `article_number`;
* render rows, details, filters, and pages;
* apply case-insensitive prefix matching for Article Number;
* apply exact case-insensitive matching for Section Type and Material Code;
* debounce each numeric filter for at least 2 seconds and compare its finite value numerically;
* keep the previous valid filtered result when a numeric control is invalid;
* sort text fields alphabetically and numeric fields numerically;
* reverse the active sort field when its heading button is repeated;
* apply filters and sorting before paging;
* preserve sort field and direction while changing pages;
* reset to page 1 when sort field or direction changes;
* reset to page 1 after a filter change;
* show at most the designer-confirmed `pageSize` records per page;
* keep `pageSize` fixed at the designer-confirmed value;
* announce result, error, and page status;
* restore focus after closing details;
* navigate previous/next records in the active filtered and sorted record set;
* keep details content in a vertically scrollable modal list;
* include Manufacturer and Article Number in the accessible row-action name and dialog title;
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
- Preserve the six data fields in data order, then Scale, Manufacturer, and Action.
- Use record identity: manufacturer and article_number.
- Before implementation, ask the designer for the maximum number of data rows per page.
- Use the confirmed page size of 25. Reject future values below 10.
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
- Add an Article Number search filter using case-insensitive prefix matching after every accepted character.
- Add exact numeric filters for Length MM, Angle °, and Secondary Angle ° with `step="any"`.
- Add Section Type and Material Code enumeration filters.
- Sort enumeration dropdown options alphabetically.
- Give Material Code the options All, C, K, and M.
- Keep Section Type and Material Code as enumerated select filters.
- Do not search from a numeric filter until it has been unchanged for at least two seconds.
- Do not launch text or numeric searches concurrently; guard text updates and debounce numeric updates.
- Keep the last valid numeric result visible for an illegal value and mark the control invalid with a red border.
- Use a native modal `<dialog>` for row details.
- Show all configured data and context fields in a vertical, scrollable label/value list.
- Do not omit fields because the current profile displays them in the table.
- Keep the page visible through a transparent or semitransparent backdrop, never an opaque black backdrop.
- Apply the shared CSS modal transition to every dialog: filter, details, error, and overwrite.
- Transition both opening and closing for about one second and respect `prefers-reduced-motion`.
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
- Let Load choose multiple JSON files, validate all of them, and atomically merge them into current memory.
- Expand each catalogue envelope into display rows with manufacturer and scale.
- Keep unrelated current records and replace an earlier manufacturer/article-number identity with the last loaded record.
- Require Manufacturer, Scale, Article Number, Section Type, and Length MM.
- Default missing angles to zero.
- Allow an empty Material Code.
- Save one catalogue envelope per manufacturer/scale group into a user-selected directory.
- Use `<manufacturer>-<scale>.json` for each generated file.
- Ask for overwrite permission when generated filenames already exist.
- Exclude manufacturer and scale from each saved data record.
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
* Wide visibility: six data fields, Scale, Manufacturer, and Action;
* normal-text contrast for header, odd, and even backgrounds in both light and dark themes;
* no horizontal or vertical cell borders;
* the longest representative value in every visible field;
* 25-row paging, the final partial page, and an empty result;
* Load of one valid catalogue envelope and of several valid envelopes;
* additive Load that retains current records not present in the new selection;
* Load rollback after one selected file fails validation;
* last-loaded-wins replacement for duplicate manufacturer/article-number identities;
* acceptance of the same article number from different manufacturers;
* rejection when Manufacturer, Scale, Article Number, Section Type, or Length MM is missing;
* defaults of `0` for omitted angles and `""` for omitted or empty material code;
* Article Number case-insensitive prefix filtering;
* exact Length MM, Angle &deg;, and Secondary Angle &deg; filtering after at least 2 seconds;
* retention of the previous valid result for illegal numeric filter values;
* Section Type and Material Code select options and exact matching;
* `All`, `C`, `K`, `M` Material Code option order;
* the filters dialog in Compact and Medium, with all six configured filters;
* no filters trigger in Wide when every filterable column is visible;
* grouped catalogue output with one file per manufacturer and scale;
* overwrite confirmation for existing generated filenames;
* no writes when overwrite permission is cancelled;
* Clear of table rows, in-memory records, details, and page state;
* configuration load in HTTP(S) and the exact generated snapshot under `file:`;
* invalid records with a missing configured field or wrong type;
* readable error dialog for file, parse, validation, configuration, and Save failures;
* keyboard opening and closing of the record details dialog;
* all eight configured fields in the details dialog at Compact and Medium, including fields already visible in the table;
* a transparent or semitransparent details backdrop that leaves the page visibly identifiable;
* an approximately one-second CSS opening and closing transition, with a reduced-motion override;
* scrollbar visibility and scroll access when details content exceeds the viewport;
* Previous and Next boundary disabling at the first and last record;
* focus restoration, zoom, and increased text size;
* no HTTP or external resource request while opened through `file:`.

[^maerklin-c-track-data]: Märklin C-track data example at commit `8157bb9251901aefccb17f79ead19f8b56d38d89`, observed 2026-11-28.
