---
type: Product Specification
title: Responsive Table Specifications
description: Shared requirements for configurable table variants with static profiles and local generated assets.
status: draft
---
# Responsive Table Specifications

These specifications define the shared behavior of statically responsive table variants. Each application can contain several tables, and each table can declare different fields and interaction choices.

The architecture and these specifications describe common rules and supported variants. Instance-specific design values and application instructions belong in:

```text
<table-name>-table.json
<table-name>-instructions.md
```

## File and variant boundaries

* [Responsive Table Architecture](table-architecture.md) and this document `MUST` contain shared concepts, variants, and requirements rather than one binding table design.
* One application `MAY` contain multiple responsive table variants.
* Every concrete table `MUST` have one `<table-name>-table.json` design and runtime-validation configuration.
* Every concrete table `MUST` have one `<table-name>-instructions.md` file that explains how to apply its configuration.
* A table's instance configuration `MUST NOT` be mixed into the shared architecture or shared specifications.
* Table-specific prompt text `MUST` be placed in `<table-name>-instructions.md`, not in the shared specifications.
* The tracks table `MUST` use [tracks-table.json](tracks-table.json) and [tracks-instructions.md](tracks-instructions.md).

## Design model

* A responsive unit `MUST` be one named table instance.
* A table instance `MUST` declare a finite profile count `N`.
* The configuration `MAY` use the three-profile baseline or another reviewed profile count.
* The three-profile baseline `MAY` use Compact, Medium, and Wide with boundaries of `40rem` and `72rem`.
* A profile `MUST` define an exact table-container width interval and visible-column list.
* The profile ranges `MUST` be ordered, non-overlapping, and complete for all expected container widths.
* The first profile `MUST` cover expected widths below the first upper boundary.
* The final profile `MUST` have no upper bound.
* Profile thresholds `SHOULD` use `rem`.
* Profile widths `MUST` refer to the table container's inline size, not to a physical device category or global viewport.
* Application viewport profiles `MUST` follow [Responsive Dimensions and Typography](responsive-dimensions-and-typography.md) and `MUST NOT` be used as a substitute for table-container profiles.
* Multiple table instances `MUST` use unique root, table, and container names.

## Configuration contract

The table design and runtime-validation configuration `MUST` be named `<table-name>-table.json` and `MUST` contain a JSON object at its root.

The root `MUST` contain:

* `schemaVersion`;
* `name`;
* `recordIdField`;
* `recordIdentityFields`;
* `design`;
* `columns`;
* `profiles`.

The configuration `SHOULD` declare:

* `artifacts`;
* `filters`;
* `actions`;
* `details`;
* `paging`;
* `actionColumnLabel`;
* `tableActions`;
* `formatting`;
* runtime data delivery and provenance;
* data merge and duplicate-identity policy;
* a data-error dialog;
* an overwrite-confirmation dialog for grouped Save;
* representative records;
* unresolved assumptions.

A schema extension `MAY` add documented fields for a specific variant. Added fields `MUST` have a defined authoring or runtime meaning in the paired instructions.

Each `columns` entry `MUST` contain:

* `field`;
* `label`;
* `type`.

Column entries `SHOULD` declare `source` for catalogue-envelope tables. `source` `MUST` identify whether the value comes from a component data record, target metadata, or catalogue metadata. Column entries `MAY` contain `required`, `default`, `allowEmpty`, a CSS class, width policy, text behavior, formatter, filter, visibility override, or other reviewed treatment.

When a component-data column is optional, its configuration `MUST` declare the complete missing-value behavior. A `default` `MUST` have the configured column type. `allowEmpty: true` `MAY` permit an empty text value. The loader `MUST` apply the declared default before display, identity checks, filtering, sorting, and Save.

Each `profiles` entry `MUST` contain:

* `name`;
* `minWidth`;
* `visibleColumns`;
* an exclusive `maxWidth` or an explicitly final unbounded state.

Every configured column `MUST` appear in at least one profile. The configuration order `MUST` define logical column order. The first identifier `MAY` be the first column, but the declared `recordIdField` remains authoritative.
`recordIdentityFields` `MUST` contain the fields that form the reviewed business identity. Every identity field `MUST` be required. The identity fields `MUST NOT` include grouping metadata unless that metadata is part of record identity.

The application `MUST` copy the table JSON beside its runtime assets and use the copied file as the runtime validation contract. Under HTTP(S), the application `MAY` read that file with one local same-origin request. Under `file:`, the application `MAY` use an exactly equivalent generated JSON snapshot embedded in the page because sibling-file fetch behavior is not portable. The runtime `MUST NOT` use the configuration to generate HTML, CSS, profiles, or Container Queries.

A configuration change `MUST` require regeneration, validation-contract review, and update of any embedded `file:` snapshot.

The `data` object `MUST` declare `recordFormat`. A catalogue-envelope format `MUST` identify the version, manufacturer, target, and component-array fields. It `MUST` also declare which target fields and component fields are validated and the grouped-Save policy.

## Visual design contract

* Every table configuration `MUST` contain a `design` object.
* `design` `MUST` declare a variant name and density.
* `design` `MUST` declare the row pattern, horizontal-border policy, and vertical-border policy.
* `design` `MUST` name the header, odd-row, even-row, and text color sources for every supported theme.
* The shared architecture's MS Excel-like baseline `MAY` be selected as the default for an application without another reviewed design.
* A table instance `MUST` inspect and adapt to the target page's existing token, spacing, typography, theme, and surface system.
* AI `MUST NOT` invent page colors without evidence from the target application or an explicit design approval.
* Page-specific colors and treatment `MUST` be generated in the local `<table-name>-table-styles.css`.
* Design rules `MUST NOT` be selected or generated in JavaScript at runtime.
* A spreadsheet-style base `MUST` provide visible cell borders and a uniform body-row surface.
* A zebra-style instance `MUST` identify separate header, odd-row, and even-row colors and `MUST` declare how row borders are treated.
* Alternating row color `MUST NOT` be the only means of communicating record identity, selected state, focus, sorting, or errors.
* Normal table text `MUST` have a contrast ratio of at least `4.5:1` against each declared row or header background in every supported theme.
* Large table text `MAY` use the WCAG large-text threshold of `3:1` only when its size and weight meet that definition.
* The design review `MUST` include light and dark mode when the application supports both.
* The design review `MUST` record the measured ratios used to approve the selected foreground/background pairs.
* These color checks `MUST NOT` be reported as complete WCAG conformance without testing the applicable control, focus, keyboard, zoom, and semantic requirements.

## Static responsive behavior

* Responsive column visibility `MUST` be implemented with static Container Queries.
* A table `MUST` use a named inline-size query container.
* A table `MUST` keep the same semantic columns in every generated profile.
* Hidden columns `MUST` be controlled by static CSS selectors.
* JavaScript `MUST NOT` measure the table or viewport to decide column visibility.
* JavaScript `MUST NOT` toggle responsive column classes.
* JavaScript `MUST NOT` create or replace Container Query rules at runtime.
* The implementation `MUST NOT` use `ResizeObserver` for responsive column selection.
* Runtime values `MUST NOT` dynamically create profile boundaries or visibility rules.
* Runtime property order `MUST NOT` determine column order or visibility.
* A variant `MAY` show different columns in different profiles when the profile matrix declares the choice.
* Expected widths `MUST NOT` depend on horizontal scrolling for normal columns.
* Horizontal scrolling `MAY` protect unsupported widths below the minimum expected width.
* Each profile `MUST` preserve usable fluid behavior through fractional widths, `min()`, `max()`, `clamp()`, wrapping, truncation, or equivalent CSS.

## Component files and insertion

* Table HTML `MUST` be inserted directly inside the page `<main>`, after the page's intro section.
* Each table `MUST` use one local stylesheet named `<table-name>-table-styles.css`.
* A table that needs JavaScript `MUST` use one local script named `<table-name>-table-code.js`.
* A table that accepts user data files `MUST` copy `<table-name>-table.json` beside the runtime page assets.
* The shared stylesheet `MUST` load before table stylesheets.
* Shared `app.js` `MUST` load before a table script that depends on shared behavior.
* Component scripts `SHOULD` load with `defer`.
* Table CSS `MUST` use the `components` layer or a nested `components.table-*` sublayer.
* Table selectors `MUST` be scoped to the table root.
* Table files `MUST NOT` depend on a remote runtime script, stylesheet, registry, CDN, or service.

## Semantic HTML

* The shared foundation `MUST` use `table`, `caption`, `thead`, `tbody`, `th`, and `td` semantics.
* A row-heading field `SHOULD` use `th scope="row"`.
* Column headings `MUST` use `scope="col"`.
* The first `<thead>` row `MUST` contain the configured column labels.
* The second `<thead>` row `MUST` contain one filter control or an empty cell for every data column.
* The last right-hand column `MUST` have the label `Action`.
* Every data-column label in the first header row `MUST` be a native `<button type="button">` sort control.
* The `Action` heading `MUST NOT` be a sort button.
* Activating a new sort column `MUST` sort in ascending order first.
* Activating the current sort column repeatedly `MUST` reverse between ascending and descending.
* Text columns `MUST` use locale-aware alphabetical comparison.
* Numeric columns `MUST` use numeric comparison rather than string comparison.
* An instance-specific comparator `MUST` be documented in the table configuration or instructions.
* Sorting `MUST` apply to filtered records before paging.
* Repeated sort activation `MUST` return to the first page.
* The active sort heading `SHOULD` expose `aria-sort="ascending"` or `aria-sort="descending"`.
* An inactive sort heading `SHOULD` expose no active `aria-sort` value.
* JavaScript `MUST` retain the sort field and direction for page changes.
* An invalid or missing sort value `MUST NOT` replace valid already displayed data.
* The second row of the `Action` column `MUST` contain `Load`, `Save`, and `Clear` buttons for a file-backed table.
* A file-backed table `MUST` declare `Load`, `Save`, and `Clear` in `tableActions`.
* `Clear` `MUST` mean clearing table data; it `MUST NOT` be presented as a filter reset.
* The `Action` column `MUST` remain present in every profile when table-wide actions are configured.
* In a profile that hides filterable columns, the second-row `Action` cell `MUST` contain a button labeled `filters`.
* The `filters` button `MUST` open a native modal `<dialog>`.
* The dialog `MUST` include every configured filter, both visible and hidden by the active profile.
* The dialog `MUST` display each configured column label and filter control as a vertical label/control row.
* The filter list `MUST` use `max-block-size` and `overflow-y: auto` when it can exceed the dialog viewport.
* The dialog `MUST` provide `Apply` and `Cancel` controls after the filter list.
* `Apply` `MUST` commit all dialog-local values to the complete active table filter state.
* `Cancel` `MUST` discard all dialog-local values and restore the complete snapshot of active table filter values.
* Opening the dialog `MUST` preserve current filter values and trap focus within the modal.
* Closing or cancelling the dialog `MUST` restore focus to the `filters` button.
* Invalid dialog numeric values `MUST` keep the dialog open and show `aria-invalid="true"` with a red border.
* A hidden filter `MUST` remain available in the dialog and return to its normal second-header filter cell when the column becomes visible.
* A table-wide button `MUST` operate on the table as a whole; it `MUST NOT` act as a row-level action.
* A row-level action `MUST` be rendered in the `Action` data cell of that row.
* Every profile `MUST` use the same logical column order in the generated source.
* Each configured column class `MUST` appear on the matching heading and body cells.
* Controls `MUST` have accessible names and native interaction behavior when available.
* Multiple table regions `MUST` have unique labels and IDs.
* When no records match, the `<tbody>` `MUST` contain exactly one empty row with one empty cell per configured column.
* The empty result row `MUST NOT` contain placeholder text or a cell-spanning message inside the table.

## Runtime record data

* Runtime records `MUST` use the structure declared by the table configuration.
* A flat JSON-array variant `MUST` contain one record object per row.
* A catalogue-envelope variant `MUST` contain one root object with configured version, manufacturer, target, and data fields.
* A catalogue-envelope `data` field `MUST` contain an array of component records.
* Version metadata `MUST` use the configured MAJOR.MINOR.PATCH format version.
* Manufacturer metadata `MUST` be non-empty text.
* Target metadata `MUST` contain every configured target field and satisfy its declared type and allowed values.
* Component records `MUST` contain every configured required `source: data` column.
* A missing optional component field `MUST` receive its declared default before the display row is committed.
* An optional text component field `MAY` accept an explicitly configured empty value.
* The loader `MUST` create one display row for every component in `data`.
* The loader `MUST` append configured target and manufacturer values to each display row without changing the source component object.
* The display column order `MUST` begin with configured data columns and `MAY` append target or catalogue context columns.
* Every displayed augmented field `MUST` have a documented `source`.
* Every record `MUST` contain the properties required by the configured columns.
* The widget `MUST` read values by configured property name.
* The declared `recordIdField` `MUST` provide a stable base identifier.
* `recordIdentityFields` `MUST` provide a stable unique identity for the augmented display row.
* A record missing a required mapped property `MUST` be rejected as invalid data.
* A declared default `MUST` match the column type and `MUST` be applied before record identity is calculated.
* Runtime values `MUST NOT` be treated as trusted HTML.
* A data update error `MUST NOT` replace valid data already displayed.
* A table with `Load` `MUST` begin with the configured initial collection, normally an empty in-memory list.
* Filtering, sorting, refresh, details navigation, and paging `MUST` read from one authoritative in-memory record list.
* These operations `MUST NOT` reread user data files for each result update.
* Data records `MUST NOT` be persisted automatically.
* Reloading the page `MUST` restore only the declared initial state, not unsaved in-memory records.

## Load, Save, Clear, and errors

* The `Load` button `MUST` open a native file chooser after user activation.
* Cancelling Load or Save `MUST` be treated as a normal user action and `MUST NOT` clear memory, show an error, or change the table.
* The Load chooser `MUST` accept JSON files and `MUST` allow multiple-file selection.
* The application `SHOULD` use `showOpenFilePicker({ multiple: true })` when available and an `<input type="file" multiple>` fallback otherwise.
* Every selected file `MUST` match the configured `recordFormat`.
* A flat-array file `MUST` contain a top-level JSON array.
* A catalogue-envelope file `MUST` contain a valid configured envelope and component array.
* Every selected file and record `MUST` be validated before any new records are committed.
* Multiple selected files `MUST` be expanded and consolidated in picker and file order.
* The configured Load mode `MUST` define whether a valid batch replaces current memory or merges into it.
* A merge Load `MUST` retain every unrelated current record.
* A failed multi-file load `MUST` leave the previous table and in-memory records unchanged.
* The configuration `MUST` declare one duplicate-identity policy.
* A `reject` policy `MUST` reject a duplicate identity and preserve the previous valid memory collection.
* A `last-loaded-wins` policy `MUST` replace an earlier record with the later record in load and file order.
* `last-loaded-wins` `MUST` apply across current memory and all selected files, without discarding unrelated records.
* A valid Load `MUST` reset paging to page one and rerender the table from the new list.
* A single-file Save mode `MUST` serialize the complete in-memory list according to its configured file contract.
* A grouped-catalogue Save mode `MUST` partition records by the configured grouping fields.
* Catalogue metadata for the same configured group `MUST` agree; conflicting versions or targets `MUST` fail the load.
* A grouped-catalogue Save `MUST` ask the user for one writable target directory.
* The application `SHOULD` use `showDirectoryPicker({ mode: "readwrite" })` for grouped-catalogue Save.
* If a generated grouped file already exists, the application `MUST` list it and request permission to overwrite before writing.
* Overwrite confirmation `MAY` cover all existing generated files in one modal request; declining `MUST` prevent every pending write.
* Each generated catalogue filename `MUST` follow the configured template, for example `{manufacturer}-{scale}.json`.
* The generated filename `MUST` be safe for the target filesystem and `MUST NOT` contain path traversal.
* A grouped-catalogue Save `MUST` rebuild version, manufacturer, target, and data from retained catalogue metadata and in-memory records.
* Augmented display fields `MUST NOT` be duplicated inside a catalogue's `data` records when they belong to manufacturer or target metadata.
* Saving `MUST NOT` depend on the active filter, sort, or page.
* A Save failure `MUST` leave memory and the table unchanged.
* The `Clear` button `MUST` empty the in-memory list and rendered data rows.
* Clear `MUST` close row details and reset paging to page one.
* Clear `MUST NOT` delete or modify any source file.
* Clear `SHOULD` disable Save when no records remain.
* File parsing, read, validation, configuration, and save errors `MUST` be shown in a modal human-readable dialog.
* The error dialog `MUST` identify the file and, when available, the one-based record and field.
* The error dialog `MUST NOT` expose raw stack traces or unhandled exception text.
* A load or save error `MUST` be announced accessibly and `MUST` restore focus to the initiating button after the error dialog closes.

## Label and value formatting

* An explicit configured label `MUST` take precedence over a derived label.
* A generated fallback label `MAY` replace underscores with spaces.
* Regular fallback words `SHOULD` use an uppercase initial letter.
* The measurement units `mm`, `cm`, `dm`, and `m` `MAY` render as `MM`, `CM`, `DM`, and `M` when the table's labeling rules declare them.
* A user-facing angular measurement label `MUST` use the degree sign `°` (`&deg;`, `&#176;`, or U+00B0) instead of the words `Degree` or `Degrees`.
* A degree-sign display rule `MUST NOT` rename data properties such as `angle_degrees`; it applies only to visible and accessible text labels.
* A formatter `MUST NOT` change filtering semantics or record identity.
* Numeric treatment `SHOULD` use end alignment and tabular numerals.
* Text treatment `MUST` declare wrap, truncate, or word-break behavior when the default is unsuitable.

## Filters

* A table variant `MAY` declare zero, one, or multiple filters.
* Each declared filter `MUST` name its field and native control type.
* Each filter `MUST` declare `type: text` or `type: numeric`.
* A text filter `MUST` use an editable text or search control unless `enumeration` is true.
* A numeric filter `MUST` use a native numeric control or an enumerated numeric selector.
* An enumerated filter `MUST` declare `enumeration: true`, accepted values, and an option sort order.
* Filter configuration `MAY` declare native constraints, debounce time, match mode, or a custom validator.
* A filter `MUST NOT` confuse a filter value with a missing record value.
* Multiple filters `MUST` combine with logical conjunction unless the configuration declares another rule.
* Filter changes `MUST` recalculate the filtered count and return to the first page when paging exists.
* Resetting filters `MUST NOT` modify source records.
* The interface `MUST` distinguish no matches from a loading or data failure.

### Text filter behavior

* A free text filter `MUST` use prefix matching: the record text `MUST` start with the complete current input.
* Text prefix matching `MUST` be case-insensitive.
* A text filter `MUST NOT` require exact equality.
* A text filter `MUST` launch one filter update after each accepted character.
* While a text filter update is running, it `MUST` prevent overlapping searches.
* A text filter `SHOULD` temporarily lock or ignore input events for only the duration of the synchronous update.
* A text filter `MUST NOT` clear or replace text that the user enters after the update begins.
* The text filter `MUST` return to normal editing immediately after the update completes.

### Numeric filter behavior

* A numeric filter `MUST` wait at least two seconds after the latest edit before launching.
* Additional edits `MUST` reset the two-second pause.
* No numeric search `MUST` run while the debounce period is active.
* Empty input `MUST` clear only that filter.
* An illegal, malformed, out-of-range, or out-of-step numeric value `MUST NOT` launch a search.
* An illegal numeric value `MUST` set `aria-invalid="true"` and a red control border.
* A valid or empty numeric value `MUST` remove the invalid state.
* The last valid result set `SHOULD` remain visible until a valid or cleared numeric search completes.

### Enumeration behavior

* An enumerated text or numeric filter `MUST` use a native `<select>`.
* Enumeration options `MUST` be fixed by configuration or derived from approved runtime values.
* Text enumeration options `MUST` be sorted alphabetically unless the configuration declares another reviewed order.
* Numeric enumeration options `MUST` be sorted numerically.
* An empty option `MUST` clear the enumeration filter.
* Selecting an enum option `MUST` launch a valid filter update and return to the first page.

## Paging

* A table variant `MAY` disable paging.
* A paged table `MUST` declare a positive-integer `pageSize` of at least `10`.
* AI `MUST` ask the designer for the maximum number of data rows per page during design or update.
* AI `MUST NOT` accept or generate a `pageSize` lower than `10`.
* A proposed or existing value `MUST` be confirmed by the designer before it becomes final.
* `pageSize` `MUST` be fixed in authoring-time configuration and generated static code.
* `pageSize` `MUST NOT` be inferred from the viewport or changed by JavaScript at runtime.
* The paging mode `MUST` be declared as client-side, server-side, or another documented strategy.
* Filters `MUST` be applied before client-side paging.
* The widget `MUST` show the current page, total page count, and filtered record count when paging is enabled.
* Previous and next controls `MUST` be disabled when no destination exists.
* Changing pages `MUST NOT` change record order or responsive profile.
* Changing pages `SHOULD` preserve or restore focus on the initiating control.

## Modal dialog presentation

* Every application modal `<dialog>` `MUST` use the semitransparent application-surface backdrop standard instead of an opaque black overlay.
* The standard backdrop `MUST` leave the underlying page visibly identifiable.
* The modal dialog surface `SHOULD` use the application surface, border, radius, elevation, and text tokens.
* Opening `MUST` transition opacity and position for approximately one second.
* Closing `MUST` use the same approximately one-second CSS transition and `MUST NOT` make a closing dialog disappear abruptly.
* The opening and closing transition `MUST` belong to CSS, including transition of `display` and `overlay` where supported.
* JavaScript `MUST NOT` implement a separate position or opacity animation loop for modal opening or closing.
* The standard `MUST` include `prefers-reduced-motion` handling that reduces the transition to an effectively immediate duration.
* Filter, details, validation/error, overwrite-confirmation, and future application dialogs `MUST` inherit the standard unless a documented, reviewed exception is approved.
* The backdrop `MUST` remain semitransparent in both light and dark themes.

## Details and row actions

* A table variant `MAY` declare zero, one, or multiple row actions.
* Table-wide actions `MUST` appear in the second row of the `Action` column.
* Row-level actions `MUST` appear in each record's `Action` data cell.
* A details action `MUST` open a modal native `<dialog>` when the active profile hides one or more table columns.
* The details dialog `MUST` display the record title and every configured data or context field as a vertical label/value list.
* Details `MUST NOT` omit a configured field because the active profile already shows it in the table.
* Details `MUST NOT` display the synthetic `Action` column as record data.
* Details fields `MUST` follow configuration order.
* The details list `MUST` use `max-block-size` and `overflow-y: auto` when content can exceed the dialog viewport.
* A visible scrollbar `MUST` indicate when details content extends beyond the available dialog height.
* A details-dialog backdrop `MUST` be transparent or semitransparent so the underlying page remains visually identifiable; an opaque black backdrop `MUST NOT` be used.
* Details opening and closing `MUST` use a CSS-only transition of approximately one second.
* A details-dialog transition `MUST` respect `prefers-reduced-motion`.
* The details dialog `MUST` provide `Previous`, `Next`, and `Close` controls.
* `Close` `MUST` be placed at the lower right of the details dialog footer.
* `Previous` and `Next` `MUST` be placed to the left of `Close`.
* `Previous` `MUST` load the previous record in the active filtered and sorted record set.
* `Next` `MUST` load the next record in the active filtered and sorted record set.
* `Previous` `MUST` be disabled for the first record.
* `Next` `MUST` be disabled for the last record.
* Previous/next navigation `MUST NOT` change filters or sorting.
* Loading another record `MUST` replace the vertical field list and update the dialog title.
* Closing or cancelling the details dialog `MUST` restore focus to the originating row action.
* The details dialog `MUST` be dismissible with `Close` and a native modal dismissal mechanism supported by the instance.
* Details `MAY` use a popover, dialog, inline region, or another documented native pattern.
* A popover `MAY` be used for non-modal details.
* A dialog `SHOULD` be used for a blocking action, editing, confirmation, or explicit decision.
* A details view `MUST` include the fields declared for that variant in a documented order.
* A row action `MUST` have an action-specific accessible name.
* Keyboard users `MUST` be able to open and close declared details.
* Closing details `MUST` restore focus to the originating action.

## JavaScript responsibility

JavaScript `MAY`:

* load the copied local table JSON once as a runtime validation contract;
* open Load and Save native file dialogs;
* retain user records in browser memory;
* read, parse, merge, validate, serialize, and clear user records;
* validate records;
* render rows and details;
* apply filters and calculate pages;
* update paging and result status;
* supplement native interactions when required;
* restore focus for complex state.

JavaScript `MUST NOT`:

* infer profile widths or column visibility from rendered content;
* move columns at runtime;
* generate responsive rules at runtime;
* use `<table-name>-table.json` to generate layout or CSS;
* fetch a remote validation contract or data file;
* depend on a reactive framework for a table unless a separate architecture decision approves it.

## Instance instructions and AI controls

* `<table-name>-instructions.md` `MUST` explain how to apply the paired JSON configuration.
* Instance-specific prompt text `MUST` live in `<table-name>-instructions.md`.
* AI `MAY` transform the configuration and instructions into static HTML, CSS, and JavaScript.
* AI `MUST` report missing data, page-container, or target-design token information as an assumption instead of inventing it.
* AI-generated decisions `MUST` be reviewed before they become implementation artifacts.
* A reviewer `MUST` test every configured profile against representative data.
* AI `MUST NOT` be required by the delivered table at runtime.

## Acceptance criteria

1. The JSON configuration names the table, record identifier, columns, profiles, and outputs.
2. Each profile renders exactly its configured column list at and immediately below its boundaries.
3. Multiple table variants can coexist without CSS, container, ID, or JavaScript collisions.
4. No JavaScript or `ResizeObserver` code changes responsive column visibility.
5. Long representative values remain usable at expected widths, browser zoom, and increased text size.
6. Records missing a required configured field are rejected.
7. Declared filters, paging, actions, and details behave according to the instance instructions.
8. Details, when present, preserve logical field order and restore focus.
9. The table has no runtime dependency on AI or a remote library.
10. The application uses one local `<table-name>-table.json` contract, or its exact generated `file:` snapshot, to validate user-selected data without a remote dependency.
11. Changing an instance configuration updates only the reviewed static artifacts, runtime validation contract, and optional `file:` snapshot for that table.
12. The shared architecture and specifications do not contain binding values for one table instance.
13. The first header row shows labels, the second header row shows filters and table-wide actions, and an empty result shows one empty body row.
14. A paged table has a designer-confirmed `pageSize` that is at least `10`.
15. Every data-column heading activates sorting, the `Action` heading does not, repeated activation reverses direction, and sorting precedes paging.
16. A text filter updates once per accepted character and cannot start overlapping updates.
17. A numeric filter starts only after at least two seconds without an edit.
18. An illegal numeric value leaves the previous valid result visible and gives the control a red invalid border.
19. Text and numeric enum dropdown options appear in the configured alphabetical or numeric order.
20. When a profile hides filterable columns, the table exposes one `filters` dialog that contains every configured filter.
21. The filter dialog has a scrollable list and working Apply and Cancel actions that update or restore the complete filter state.
22. Hidden-column details use a modal vertical list with Previous/Next/Close controls and correct record boundaries.
23. Load expands configured file formats atomically into one in-memory display list according to the configured replace or merge policy.
24. Catalogue Load augments component data rows with manufacturer and target values without changing the source envelope's `data` schema.
25. A last-loaded-wins merge replaces duplicate business identities in load order and retains unrelated current records.
26. Missing optional fields receive configured typed defaults before rendering and saving.
27. Grouped Save writes one configured catalogue file per manufacturer/scale group into a user-selected directory and requests permission before overwriting existing files.
28. Clear empties memory and the rendered rows.
29. File, parsing, validation, and grouped-save failures appear in a readable modal dialog and leave prior valid data unchanged.
30. Every instance declares a page-specific design, and each supported theme has a verified normal-text contrast ratio of at least `4.5:1`.
31. Every modal dialog uses the shared semitransparent backdrop and a CSS-only approximately one-second opening and closing transition.
32. Modal opening and closing transitions respect `prefers-reduced-motion`.

## Open draft decisions

* define which additional column types and formatters the shared implementation will support;
* decide whether generated table manifests are needed in addition to the copied runtime validation JSON;
* decide when a static fallback is required for JavaScript-rendered data;
* approve additional profile or interaction variants as applications require them.
