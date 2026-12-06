---
type: Product Architecture
title: Responsive Table Architecture
description: Shared architecture for multiple static, table-specific responsive variants with authoring-time configuration.
status: draft
generated:
  by: process:llmwiki-maintenance
  at: "2026-12-02T16:23:50.274+01:00"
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

The configuration is an authoring input. The delivered browser application must use generated, static HTML, CSS, and JavaScript; it must not fetch or interpret `<table-name>-table.json` at runtime.

## Shared model and table variants

A responsive table variant declares:

* a unique table name and CSS container name;
* one or more complete width profiles;
* the configured logical column order;
* the visible columns in every profile;
* table-specific widths and text treatment;
* optional filters, row actions, details, and paging;
* the runtime record identifier;
* the local output files for HTML, CSS, and JavaScript.

The following three-profile model is the default variant, not a universal requirement:

| Profile | Table-container width `w` | Default intent |
| --- | --- | --- |
| Compact | `0rem <= w < 40rem` | Keep the row identifier and essential actions visible. |
| Medium | `40rem <= w < 72rem` | Add the high-value fields. |
| Wide | `72rem <= w` | Expose the complete or preferred wide field set. |

A table variant can define a different profile count or different boundaries when its page shell and field widths require them. The configuration file records the approved choice. Widths must remain static and reviewable.

The page shell owns the available space. The table host must occupy that space and expose it as a named inline-size query container. Multiple tables can coexist when each host and container name is unique.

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

## Header, filter, and empty rows

The standard table header has two lines:

1. The first `<thead>` row contains the visible column labels.
2. The second `<thead>` row contains one filter control for each filterable data column. A data column without a filter has an empty filter cell.

The final column on the right is named `Action`. Its second-row cell contains buttons that operate on the whole table, such as clearing filters or refreshing the record set. Row-level actions belong in the `Action` data cells of the `<tbody>`, not in the filter row.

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

## Hidden-column details dialog

When a profile hides one or more columns, a row's `Action` cell can open a modal details dialog for that record. The dialog presents the record title and the hidden field values as a vertical label/value list. It does not use the table's filter or sort controls as part of the record content.

```html
<dialog class="table-details-dialog" aria-labelledby="record-details-title">
  <form method="dialog" class="table-details-form">
    <h2 id="record-details-title">Article Number 20224</h2>

    <div class="table-details-list">
      <dl>
        <div>
          <dt>Section Type</dt>
          <dd>Curve</dd>
        </div>
        <div>
          <dt>Length MM</dt>
          <dd>185.55</dd>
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
        <button type="button" name="clearFilters">Clear filters</button>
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

`<table-name>-table.json` is the table's design configuration. Its root is an object so one file can describe a complete variant. It contains the table identity, record model, columns, profiles, optional interactions, formatting, and generated output names.

A concise structural example is:

```json
{
  "schemaVersion": 1,
  "name": "example",
  "recordIdField": "record_id",
  "columns": [
    {
      "field": "record_id",
      "label": "Record ID",
      "type": "text"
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
  "tableActions": [],
  "paging": {
    "mode": "none"
  },
  "artifacts": {
    "htmlTarget": "example.html",
    "stylesheet": "example-table-styles.css",
    "script": "example-table-code.js"
  }
}
```

The schema can gain fields when a table variant needs a documented capability. Unknown visual or interaction requirements must be explained in the paired `<table-name>-instructions.md`; they must not be inferred from sample values.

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

Generated selectors must be scoped to the table root. The static CSS may repeat profile-specific selectors when repetition makes the design reviewable. Do not add width measurement, runtime class switching, or generated Container Queries in JavaScript.

## Component JavaScript

Name the local script `<table-name>-table-code.js`. Load it with `defer` after shared `app.js` when the table uses shared behavior.

JavaScript may:

* validate runtime records;
* render rows and detail content;
* apply filters;
* calculate pages;
* update result and paging status;
* supplement native focus or interaction behavior.

JavaScript must not:

* fetch or parse the design configuration;
* infer responsive profile widths from rendered content;
* decide which configured column fits;
* create or replace Container Queries;
* depend on a framework or runtime AI service.

The runtime data source and delivery mode are declared per table. An embedded static copy is suitable for complete local-file pages when no runtime fetch is required.

## Details, filters, and paging variants

A table may define:

* no filter, one filter, or several filters;
* no paging, client-side paging, or an approved server-side paging contract;
* no row action, a modal hidden-column details dialog, a popover for non-modal details, or a dialog for blocking or editable interaction;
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
