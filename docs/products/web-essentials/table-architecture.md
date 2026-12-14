---
type: Product Architecture
title: Responsive Table Architecture
description: Shared architecture for responsive, application-styled table variants with local data validation.
status: draft
generated:
  by: process:llmwiki-maintenance
  at: "2026-12-12T08:48:26.704+01:00"
---
# Responsive Table Architecture

This architecture supports multiple table instances in one application. A table instance owns its fields, profile widths, column visibility, filters, actions, value formatting, and paging behavior. Shared semantics and implementation rules do not require every table to use the same columns or the same profile count.

The general architecture and its normative requirements are defined here and in [Responsive Table Specifications](table-specs.md). Each concrete table keeps its design configuration and application instructions in separate files:

```text
<table-name>-table.json
<table-name>-instructions.md
```

The first table variant is the tracks table:

* [Tracks table configuration](tracks-table.json)
* [Tracks table instructions](tracks-instructions.md)

The configuration has two responsibilities. It remains the design input for generated, static HTML and CSS, and it becomes the local runtime contract for validating data files. The delivered application copies `<table-name>-table.json` beside its page assets and loads that local copy during initialization.

Runtime use is deliberately narrow: JavaScript reads the record identifier, required fields, declared types, validation rules, and file-operation settings. It does not reconstruct layout, create Container Queries, or change column visibility from the configuration. Those concerns remain generated and static.

## Shared model and table variants

A responsive table variant declares:

* a unique table name and CSS container name;
* a page-specific visual design;
* one or more complete width profiles;
* the configured logical column order;
* the visible columns in every profile;
* table-specific widths and text treatment;
* optional filters, row actions, details, and paging;
* the runtime record identifier;
* the local output files for HTML, CSS, JavaScript, and the runtime validation JSON.

The following three-profile model is the default variant, not a universal requirement:

| Profile | Table-container width `w` | Default intent |
| --- | --- | --- |
| Compact | `0rem <= w < 40rem` | Keep the row identifier and essential actions visible. |
| Medium | `40rem <= w < 72rem` | Add the high-value fields. |
| Wide | `72rem <= w` | Expose the complete or preferred wide field set. |

A table variant can define a different profile count or different boundaries when its page shell and field widths require them. The configuration file records the approved choice. Widths must remain static and reviewable.

The page shell owns the available space. The table host must occupy that space and expose it as a named inline-size query container. Multiple tables can coexist when each host and container name is unique.

Table Container Query profiles are distinct from the application-wide viewport profiles documented in [Responsive Dimensions and Typography](responsive-dimensions-and-typography.md). Application profiles control the shell and shared presentation; table profiles control only the visible columns and component treatment inside a named table container.

## Shared contract

The shared table foundation provides:

* semantic `table`, `caption`, `thead`, `tbody`, `th`, and `td` structure;
* optional native filters and paging controls;
* logical record order independent of runtime object property order;
* static Container Query-based column visibility;
* accessible names, focus behavior, and status announcements;
* native popover or dialog options for row details;
* a consistent loading, error, empty-result, and end-of-data model;
* generated type-specific text, numeric, or other documented column treatment.

The shared contract does not prescribe one universal field list, one profile matrix, one filter, one page size, one row action, or one data source.

## Page-specific visual design

Every table must declare how it appears inside the target page. Column visibility, HTML semantics, file operations, and responsive profiles do not determine the visual identity of a table. The application shell, design tokens, density, selected theme, and surrounding components do.

The table configuration therefore contains a `design` object. The object identifies the visual variant, density, border model, row treatment, semantic color tokens, and contrast target.

The shared baseline is a simple MS Excel-like design:

* a restrained neutral header surface;
* compact and predictable cell padding;
* a visible border around the table;
* thin horizontal and vertical cell separators;
* a uniform body-row surface;
* left-aligned text and end-aligned numeric values;
* a visually distinct header without changing semantic table markup.

This baseline is deliberately simple because it resembles a familiar spreadsheet grid without copying an application brand or one fixed color palette:

```css
@layer components.table-base {
  .spreadsheet-table {
    border: 1px solid var(--table-border-color);
    border-collapse: collapse;
    inline-size: 100%;
    table-layout: fixed;
  }

  .spreadsheet-table th,
  .spreadsheet-table td {
    padding: var(--space-sm) var(--space-md);
    border: 1px solid var(--table-border-color);
  }

  .spreadsheet-table thead {
    background: var(--table-header-background);
    color: var(--table-header-text);
    font-weight: 700;
  }

  .spreadsheet-table tbody tr {
    background: var(--table-body-background);
    color: var(--table-body-text);
  }
}
```

The baseline tokens are placeholders. AI must not invent final application colors. It must inspect the target page's token layer, light/dark behavior, typography, spacing, surfaces, focus treatment, and neighboring panels, then create table-specific static CSS from those approved tokens.

An application can override the baseline with a local design variant. For example, a product can keep the information hierarchy of a spreadsheet while removing horizontal borders and using alternating row backgrounds. That choice belongs to the specific table configuration and its generated `components.table-instance` stylesheet, not to the shared semantic or JavaScript model.

Every selected background must be reviewed with its actual foreground text in every supported theme. A normal-text background pair must meet the WCAG 2.2 AA contrast threshold of `4.5:1`. This color check does not establish complete WCAG conformance; focus, controls, semantics, zoom, keyboard use, and other criteria still require review.

## Header, filter, and empty rows

The standard table header has two lines:

1. The first `<thead>` row contains the visible column labels.
2. The second `<thead>` row contains one filter control for each filterable data column. A data column without a filter has an empty filter cell.

The final column on the right is named `Action`. Its second-row cell contains the table-wide data buttons `Load`, `Save`, and `Clear`. It can also contain the `filters` trigger when the active profile hides filterable columns. Row-level actions belong in the `Action` data cells of the `<tbody>`, not in the filter row.

The `Action` column remains present in every profile when table-wide actions are configured. A wide profile can have an empty `Action` data cell when it declares no row-level action.

When a profile hides one or more filterable columns, their second-row filter controls are not shown in the table header. The second-row `Action` cell contains a native button labeled `filters`. Activating it opens a modal `<dialog>` that contains every configured filter, regardless of whether that filter is currently visible in the table header.

The modal has one form row for each configured filterable column. Each row combines the column label and the same native control defined in the table configuration:

```html
<dialog class="table-filter-dialog" aria-labelledby="table-filter-dialog-title">
  <form method="dialog" class="table-filter-form">
    <h2 id="table-filter-dialog-title">Filters</h2>

    <div class="table-filter-list">
      <label>
        <span>Section Type</span>
        <select name="section_type">
          <option value="">All</option>
        </select>
      </label>
    </div>

    <footer class="table-filter-actions">
      <button type="submit" value="apply">Apply</button>
      <button type="submit" value="cancel">Cancel</button>
    </footer>
  </form>
</dialog>
```

The list is vertical and independent of the table profile. If it exceeds the available dialog height, the scrollable list must use an explicit scrollbar, maximum block size, and overflow scrolling. The Apply action commits all dialog-local values to the table, including values for visible and hidden filter columns. The Cancel action discards dialog-local changes and restores the complete snapshot of active filter values.

Opening the dialog must preserve the current filter values and make the dialog the modal focus boundary. Closing or cancelling must restore focus to the `filters` button. Submitting invalid numeric values must keep the dialog open and mark the invalid control with `aria-invalid="true"` and a red border.

No filter is permanently removed from the table state. Visible filters remain in the header, hidden filters remain available in the dialog, and both sets participate in Apply and Cancel.

The first header row renders a native sort button inside every data-column heading. The `Action` heading is static text and is never a sort control. The sort button uses `type="button"`, exposes the current direction through `aria-sort` on the heading, and changes between ascending and descending on repeated activation.

The column `type` determines comparison:

* `text`: compare normalized text in the current locale;
* `numeric`: compare numeric values, treating the configured formatter as presentation only;
* another documented type: use the instance-specific comparator declared in the configuration.

Sorting is applied to the filtered result set, then paging calculates the visible slice. Switching to another column starts in ascending order; repeating the active column reverses the direction. An invalid or missing sort value must not replace already displayed data.

## Record details dialog

When a profile hides one or more columns, a row's `Action` cell can open a modal details dialog for that record. The dialog presents the record title and every configured data or context field as a vertical label/value list in configuration order. A field remains in the dialog even when the active table profile already shows it. The `Action` control column is not record data and does not appear in the list. The dialog does not use the table's filter or sort controls as part of the record content.

```html
<dialog class="table-details-dialog" aria-labelledby="record-details-title">
  <form method="dialog" class="table-details-form">
    <h2 id="record-details-title">Article Number 20224</h2>

    <div class="table-details-list">
      <dl>
        <div>
          <dt>Article Number</dt>
          <dd>20224</dd>
        </div>
        <div>
          <dt>Section Type</dt>
          <dd>Curve</dd>
        </div>
        <div>
          <dt>Length MM</dt>
          <dd>185.55</dd>
        </div>
        <div>
          <dt>Angle °</dt>
          <dd>24.3</dd>
        </div>
        <div>
          <dt>Secondary Angle °</dt>
          <dd>0</dd>
        </div>
        <div>
          <dt>Material Code</dt>
          <dd>C</dd>
        </div>
        <div>
          <dt>Scale</dt>
          <dd>H0</dd>
        </div>
        <div>
          <dt>Manufacturer</dt>
          <dd>Märklin</dd>
        </div>
      </dl>
    </div>

    <footer class="table-details-actions">
      <div class="table-details-navigation">
        <button type="button" name="previous" disabled>Previous</button>
        <button type="button" name="next">Next</button>
      </div>
      <button type="submit" value="close">Close</button>
    </footer>
  </form>
</dialog>
```

The details list is scrollable. It uses a maximum block size and `overflow-y: auto` so the browser shows a vertical scrollbar whenever its content exceeds the available dialog height. The detail controls remain outside or fixed at the bottom of the scrollable content so they do not disappear while the user scrolls.

`Previous` and `Next` move through the complete ordered record set produced by the active filters and sort order. Page boundaries do not prevent navigation. `Previous` is disabled for the first record, and `Next` is disabled for the last record. Loading another record replaces the vertical field list and updates the modal title.

`Close` is placed at the lower right of the dialog footer. `Previous` and `Next` are placed to its left. Closing or cancelling restores focus to the originating row action.

The dialog is modal and traps keyboard focus. It can contain a scrollable list longer than the screen, but the user must be able to dismiss it without completing an edit.

The dialog backdrop must leave the page visually identifiable. Use a transparent backdrop or a semitransparent application-surface tint; do not replace the page with an opaque black background.

Modal presentation is an application-wide shared behavior. Every native modal dialog, including filter, details, validation/error, and overwrite-confirmation dialogs, uses the same CSS-only opening and closing transition of about one second. The dialog and backdrop transition belong to shared component CSS, respect `prefers-reduced-motion`, and do not require JavaScript animation logic. Closing must remain smooth: it must not rely on an immediate removed-open state or JavaScript opacity/position interpolation.

When the table has no records, render one empty row below the two header lines. The third line contains one empty cell for every configured column, including `Action`. It must not add placeholder text or a colspan. External status text may explain that the result set is empty, but the table's empty body row remains blank.

For example:

```html
<table class="example-table">
  <thead>
    <tr>
      <th scope="col">Record ID</th>
      <th scope="col">Section Type</th>
      <th scope="col">Action</th>
    </tr>
    <tr>
      <td>
        <input type="search" name="record_id" aria-label="Filter Record ID">
      </td>
      <td>
        <select name="section_type" aria-label="Filter Section Type">
          <option value="">All</option>
        </select>
      </td>
      <td>
        <button type="button" name="loadData">Load</button>
        <button type="button" name="saveData">Save</button>
        <button type="button" name="clearData">Clear</button>
      </td>
    </tr>
  </thead>
  <tbody>
    <!-- No records: keep the third line visually present -->
    <tr>
      <td></td>
      <td></td>
      <td></td>
    </tr>
  </tbody>
</table>
```

The empty row is generated only when the filtered result set contains no records. It is removed when at least one record is available. Profile CSS can hide a configured data column, but the shared HTML source still keeps the same logical column order.

## Filter controls and update behavior

Every configured filter belongs to one of these controls:

* **Text search**: an editable `<input type="search">` that starts a filter after each accepted character;
* **Numeric input**: an `<input type="number">` that starts a filter after a 2-second pause in editing;
* **Text enumeration**: a `<select>` containing a finite set of text values;
* **Numeric enumeration**: a `<select>` containing a finite set of numeric values.

Text and numeric filter fields can use enumerations. An enumerated filter uses a dropdown instead of free text or free number entry.

The filter configuration can declare:

```json
{
  "field": "section_type",
  "label": "Section Type",
  "type": "text",
  "control": "select",
  "enumeration": true,
  "enumValues": [
    { "value": "buffer_stop_track", "label": "Buffer Stop Track" },
    { "value": "connector", "label": "Connector" },
    { "value": "curve", "label": "Curve" }
  ],
  "enumSort": "alphabetical",
  "match": "exact"
}
```

An enumeration defines both the accepted values and their labels. If the configuration provides raw values only, AI can derive display labels with the same deterministic label rule used by the column. Dropdown options must be sorted according to `enumSort`: `alphabetical` for text labels or `numeric` for numeric values.

### Text filters

A free text filter does not require exact or full-value matching. It keeps only records whose displayed or indexed text value starts with the complete current input, using case-insensitive comparison.

For example, `c` matches `Connector`, `Curve`, and `Crossing`; `cu` narrows that result to `Curve`; adding `t` narrows it further only if a later value begins with `cut`. The update is reentrant-safe:

1. capture the current input value;
2. mark the filter update as busy;
3. temporarily prevent a second filter from starting while the first update is running;
4. filter and render the result once;
5. unlock the control and retain normal editing.

The control `SHOULD` be temporarily `readOnly` or otherwise ignore new input events only for the duration of the synchronous update. It must not launch overlapping text searches or replace the user's current input. Additional input remains available immediately after the update completes.

### Numeric filters

A numeric filter starts only after the user stops changing the value for at least two seconds. It must use the configured valid range and native numeric constraints. While the debounce period is active, no search is launched.

If the value is empty, the filter clears only that field and includes all values. If the value is illegal, the filter does not launch:

* set `aria-invalid="true"` on the control;
* add or retain a red invalid border;
* keep the last valid result set visible;
* remove the invalid state after a valid or empty value is entered.

The numeric filter may use a minimum, maximum, step, integer requirement, or application-specific validator. A value that passes JavaScript validation but is outside a native constraint is invalid.

For example, the invalid state can use the existing semantic danger token:

```css
.table-filter-control[aria-invalid="true"] {
  border: 2px solid var(--color-danger);
}
```

### Enumerations

A text or numeric field with an enumeration uses `<select>` instead of free entry. The empty option clears that filter. Options are sorted with locale-aware text comparison or numeric comparison according to `enumSort`. Selecting an option is a valid filter update and should return the table to page one.

## Instance configuration

`<table-name>-table.json` is the table's design and runtime-validation configuration. Its root is an object so one file can describe a complete variant. It contains the table identity, record model, columns, profiles, file-operation policy, optional interactions, formatting, and generated output names.

A concise structural example is:

```json
{
  "schemaVersion": 1,
  "name": "example",
  "recordIdField": "record_id",
  "recordIdentityFields": ["record_id"],
  "design": {
    "variant": "spreadsheet",
    "density": "compact",
    "rowPattern": "uniform",
    "horizontalBorders": true,
    "verticalBorders": true,
    "colors": {
      "header": "var(--table-header-background)",
      "oddRow": "var(--table-body-background)",
      "evenRow": "var(--table-body-background)",
      "text": "var(--table-body-text)"
    },
    "contrastTarget": "WCAG-2.2-AA"
  },
  "data": {
    "recordFormat": "flat-json-array",
    "runtimeDelivery": "user-selected-json-files",
    "storage": "browser-memory",
    "loadMode": "replace",
    "mergeMode": "single-list",
    "duplicateIdentity": "reject"
  },
  "columns": [
    {
      "field": "record_id",
      "label": "Record ID",
      "type": "text",
      "source": "data"
    }
  ],
  "profiles": [
    {
      "name": "compact",
      "minWidth": "0rem",
      "maxWidth": "40rem",
      "visibleColumns": ["record_id"]
    }
  ],
  "filters": [],
  "actions": [],
  "actionColumnLabel": "Action",
  "tableActions": [
    { "name": "load", "label": "Load", "control": "button" },
    { "name": "save", "label": "Save", "control": "button" },
    { "name": "clear", "label": "Clear", "control": "button" }
  ],
  "dataErrorDialog": {
    "title": "Table Data Error",
    "closeLabel": "Close"
  },
  "overwriteDialog": {
    "title": "Overwrite catalogue files?",
    "cancelLabel": "Cancel",
    "overwriteLabel": "Overwrite"
  },
  "paging": {
    "mode": "none"
  },
  "artifacts": {
    "htmlTarget": "example.html",
    "stylesheet": "example-table-styles.css",
    "script": "example-table-code.js",
    "configuration": "example-table.json"
  }
}
```

The schema can gain fields when a table variant needs a documented capability. Unknown visual or interaction requirements must be explained in the paired `<table-name>-instructions.md`; they must not be inferred from sample values.

## In-memory data and file operations

The table has one authoritative display collection named `records`. Initialization starts with an empty collection unless the page explicitly defines another reviewed source. Refresh, filter, sort, details navigation, paging, and Save derive from `records`; they do not reread a data file. A catalogue-envelope table also keeps one metadata map for the manufacturer/scale groups needed to reconstruct Save output.

The `Load`, `Save`, and `Clear` controls operate as follows:

* **Load** opens the operating system's file chooser, allows one or more JSON files, reads them, validates them, and applies the configured replace or merge policy after the complete batch succeeds.
* **Save** serializes all records in memory according to the configured output mode.
* **Clear** empties `records`, clears the rendered body, closes row details, and resets paging to page one. It does not delete or modify any source file.

Load is atomic. The previous `records` value remains available until every selected file has parsed and passed validation. If any file fails, the table shows one human-readable modal error and keeps the previous data unchanged.

`recordFormat` selects the input contract:

* `flat-json-array`: each file contains one top-level array; Load appends each array to the merged list.
* `catalogue-envelope`: each file contains a single object with configured version, manufacturer, target, and data fields. Load validates the envelope, copies each configured data field into one display row, augments that row with configured target and manufacturer fields, and appends the expanded rows to the merged list.

The load transaction is atomic. The previous `records` value remains unchanged if any selected file is invalid. `loadMode` defines whether a valid batch replaces the current collection or starts from it:

* `replace`: build the next collection only from the selected batch;
* `merge`: start with the current collection and merge the selected records in picker and file order.

`recordIdentityFields` declares the business identity. A track record, for example, uses `["manufacturer", "article_number"]`, so the same article number from another manufacturer remains distinct and Scale does not enter the identity.

`duplicateIdentity` defines the conflict policy. Supported policies must be reviewed for the instance:

* `reject`: reject the complete batch when the next collection contains a duplicate identity;
* `last-loaded-wins`: replace the earlier value with the last record read in file order.

An upsert merge applies the duplicate policy to current memory, to records within one file, and to records across selected files. It must not discard unrelated current records.

An envelope table keeps catalogue metadata separately from display rows. If several selected files map to the same manufacturer/scale catalogue, their metadata must agree before the rows are merged.

The tracks catalogue uses this shape:

```json
{
  "version": "1.0.0",
  "manufacturer": "Märklin",
  "target": {
    "scale": "H0",
    "scale_ratio": "1:87",
    "gauge_mm": 16.5,
    "electrical_system": "ac_centre_rail"
  },
  "data": [
    {
      "article_number": "20224",
      "section_type": "curve",
      "length_mm": 185.55,
      "angle_degrees": 24.3,
      "secondary_angle_degrees": 0,
      "material_code": "C"
    }
  ]
}
```

The table displays the six component fields from `data` in their declared order. It then appends configured context columns, currently `scale` from `target` and `manufacturer` from the envelope. The same context values provide the grouped-Save fields.

For Tracks, `manufacturer`, `scale`, `article_number`, `section_type`, and `length_mm` must be present and valid. Missing angle fields use the configured numeric default `0`, and missing or empty material code uses the configured text default `""`. Normalized values become part of the authoritative display record and are serialized with that form during Save.

Runtime loading does not persist records automatically. A page reload returns the table to its declared initial state. Save is the explicit way to create a durable local file.

### Local configuration loading

The generated application copies `<table-name>-table.json` into the local runtime assets. The script reads that local configuration once during table initialization and validates each selected data file against it.

On HTTP(S), the script can read the copied JSON with one local same-origin request. On direct `file:` pages, where browser file fetch behavior is not reliably portable, the build or AI-generated artifact includes an exact local snapshot of the same JSON as a non-executable JSON script block:

```html
<script type="application/json" id="example-table-configuration">
  {"schemaVersion":1,"name":"example","recordIdField":"record_id","columns":[{"field":"record_id","label":"Record ID","type":"text"}],"profiles":[{"name":"compact","minWidth":"0rem","maxWidth":null,"visibleColumns":["record_id"]}]}
</script>
```

The embedded snapshot and copied JSON file must be generated from the same source. The runtime can use the embedded snapshot in `file:` mode and the copied JSON in HTTP(S) mode. Neither mode reconstructs profiles or CSS at runtime.

### Native file dialogs

Prefer the browser File System Access API when it is available:

* `showOpenFilePicker({ multiple: true })` for Load;
* `showDirectoryPicker({ mode: "readwrite" })` for grouped Save;
* `showSaveFilePicker()` only for a single-file Save mode.

Use native `<input type="file" multiple accept=".json,application/json">` as the Load fallback. A grouped-catalogue Save requires a writable directory and does not silently replace the folder requirement with unrelated per-file downloads.

These calls require a user activation. They do not need a server, package, framework, or external service. When the directory API is unavailable, show a human-readable error instead of writing to an unexpected location.

Cancelling any file or directory picker is a normal user action. It does not clear memory, rerender with empty data, or show an error.

### Grouped catalogue Save

A grouped-catalogue table declares:

* one or more grouping fields, for example `["manufacturer", "scale"]`;
* a filename template, for example `{manufacturer}-{scale}.json`;
* the fields copied from each display row back to the envelope `data` array;
* the retained catalogue metadata used to rebuild `version`, `manufacturer`, and `target`.

Save first prepares every output catalogue and filename. It then asks the user for one target directory. If that directory already contains any generated filename, the application must list those files in a modal confirmation and request permission to overwrite them all. Cancellation performs no writes.

After permission, each group is serialized as a complete catalogue envelope. Display-only augmented fields such as `scale` and `manufacturer` are not duplicated inside the `data` records.

### Validation and user errors

The local configuration validates the selected record format:

* a flat-array root or a complete configured catalogue envelope;
* envelope version, manufacturer, target, and data fields for catalogue files;
* every required configured data field exists;
* every optional data field has a declared default or explicitly supported empty value;
* required target fields and allowed values;
* every value matches the configured `type`;
* numeric values are finite and satisfy documented constraints;
* the composite record identity is present and unique;
* configured enum values are accepted values.

A parse, file-read, configuration, or record-validation failure opens a modal error dialog:

```html
<dialog class="table-data-error" aria-labelledby="table-data-error-title">
  <h2 id="table-data-error-title">Table Data Error</h2>
  <p data-error-message></p>
  <form method="dialog">
    <button type="submit">Close</button>
  </form>
</dialog>
```

Messages must identify the file and, when available, the one-based record and field. They must be understandable to a user, for example: `tracks-2.json: record 4 has no value for "Length MM".`

Configuration loading failures prevent data actions until a valid contract is available. A Save failure leaves the memory and table unchanged. Validation errors never expose stack traces or raw exception text in the modal.

## Column and profile declaration

Configuration record order defines logical column order. Each profile maps a finite width interval to a list of visible columns. The configuration can also define column widths, wrapping, truncation, alignment, formatters, filters, and actions for each profile or for the complete variant.

The same column class appears on its matching heading and body cells. This makes a static profile map explicit and reviewable.

The runtime property order is irrelevant. Values read by field name must match the configured record model. Raw property values must not be treated as trusted HTML.

## HTML insertion

Add the generated table root directly inside the page `<main>` after the page intro. Use a unique region and table class for the instance:

```html
<section class="example-table-region" aria-labelledby="example-table-title">
  <h2 id="example-table-title">Example records</h2>

  <form class="table-filters">
    <!-- Optional table-specific native controls -->
  </form>

  <table class="data-table example-table">
    <caption>Example records</caption>
    <thead>
      <tr>
        <th scope="col" class="column--record-id">Record ID</th>
      </tr>
    </thead>
    <tbody></tbody>
  </table>

  <nav class="table-pagination" aria-label="Example table pages">
    <!-- Optional previous, status, and next controls -->
  </nav>
</section>
```

The page owns the component position. The table root owns its controls, records, status, actions, and detail content.

## Component CSS

Keep each table stylesheet local and separate from the shared stylesheet. Name it `<table-name>-table-styles.css` and load it after `styles.css`.

Put the MS Excel-like shared treatment in `components.table-base` and the page-specific surface, border, row, and density decisions in `components.table-instance`. Use static application tokens whenever possible; do not create one-off colors that conflict with the page design.

Use nested `components` sublayers to separate reusable table rules from the selected instance:

```css
@layer components.table-base, components.table-instance, components.table-details;

@layer components.table-base {
  .example-table-region {
    container: example-table / inline-size;
    inline-size: 100%;
  }

  .example-table {
    inline-size: 100%;
    table-layout: fixed;
  }
}

@layer components.table-instance {
  /* Static compact state and profile Container Queries */
}
```

Generated selectors must be scoped to the table root. The static CSS may repeat profile-specific selectors when repetition makes the design reviewable. Do not add width measurement, runtime class switching, generated Container Queries, or runtime design-token selection in JavaScript.

## Component JavaScript

Name the local script `<table-name>-table-code.js`. Load it with `defer` after shared `app.js` when the table uses shared behavior.

JavaScript may:

* load `<table-name>-table.json` or its generated `file:` snapshot once;
* open native Load and Save file dialogs;
* keep the authoritative record list in browser memory;
* read, merge, validate, serialize, and clear that list;
* validate runtime records;
* render rows and detail content;
* apply filters;
* calculate pages;
* update result and paging status;
* supplement native focus or interaction behavior.

JavaScript must not:

* infer responsive profile widths from rendered content;
* decide which configured column fits;
* create or replace Container Queries;
* use the configuration to generate HTML or CSS;
* read selected data files through a remote service;
* depend on a framework or runtime AI service.

The runtime data source and delivery mode are declared per table. User-selected files are held in memory until Save, Clear, or page exit. Refresh, filtering, sorting, and pagination operate on that memory without rereading files.

## Details, filters, and paging variants

A table may define:

* no filter, one filter, or several filters;
* no paging, client-side paging, or an approved server-side paging contract;
* no row action, a modal record-details dialog, a popover for non-modal details, or a dialog for blocking or editable interaction;
* formatters for identifiers, enum-like values, numbers, dates, or units.

Each option belongs to the table configuration and its instructions. The shared architecture supplies the permitted interaction patterns, not one mandatory choice for every table.

When paging is enabled, AI must ask the designer for the maximum number of data rows per page while the table is being designed or updated. The value must be a positive integer of at least `10`. It must be fixed in the table configuration and generated static code. It must not be a runtime setting, a lower page-size fallback, or a value inferred from the viewport.

The first complete table implementation may propose `20` as a reasonable draft, but the proposal must be confirmed before implementation. If the designer gives a value below `10`, AI must reject it and ask for a value of `10` or greater.

## Instance instructions and authoring

`<table-name>-instructions.md` explains how to apply the configuration to a specific page. It can contain the authoring prompt, local data-preparation steps, generated filenames, assumptions, and review checklist.

AI may use the configuration and instructions to generate static artifacts, but the browser does not require AI. A configuration change requires regeneration and review of the affected HTML, CSS, JavaScript, and tests.

## Validation

Test every table variant at:

* a width immediately below and at every configured profile boundary;
* the expected minimum and maximum widths of its page shell;
* increased text size and browser zoom;
* the longest representative value in each displayed column;
* keyboard and screen-reader use;
* filtered, empty, loading, and failure states when those states exist;
* first, middle, and final pages when paging exists.

The tests verify the declared instance. They do not attempt to prove that one universal table layout works for all tables.
