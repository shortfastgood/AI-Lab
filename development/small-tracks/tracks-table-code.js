(() => {
  "use strict";

  const root = document.querySelector(".tracks-table-region");
  if (!root) {
    console.error("The tracks table root is missing.");
    return;
  }

  const tableBody = root.querySelector("#tracks-table-body");
  const tableStatus = root.querySelector("#tracks-table-status");
  const pageStatus = root.querySelector("#tracks-page-status");
  const loadButton = root.querySelector('[data-table-action="load"]');
  const saveButton = root.querySelector('[data-table-action="save"]');
  const clearButton = root.querySelector('[data-table-action="clear"]');
  const filtersButton = root.querySelector('[data-table-action="filters"]');
  const loadInput = root.querySelector("#tracks-data-input");
  const previousPageButton = root.querySelector('[data-page-action="previous"]');
  const nextPageButton = root.querySelector('[data-page-action="next"]');
  const filterDialog = root.querySelector("#tracks-filter-dialog");
  const filterForm = root.querySelector("#tracks-filter-form");
  const filterList = root.querySelector("#tracks-filter-list");
  const filterCancelButton = root.querySelector('[data-filter-dialog-action="cancel"]');
  const detailsDialog = root.querySelector("#tracks-details-dialog");
  const detailsTitle = root.querySelector("#tracks-details-title");
  const detailsList = root.querySelector("#tracks-details-list");
  const detailsPreviousButton = root.querySelector('[data-details-action="previous"]');
  const detailsNextButton = root.querySelector('[data-details-action="next"]');
  const errorDialog = root.querySelector("#tracks-error-dialog");
  const errorMessage = root.querySelector("#tracks-error-message");
  const overwriteDialog = root.querySelector("#tracks-overwrite-dialog");
  const overwriteList = root.querySelector("#tracks-overwrite-list");
  const configurationElement = document.querySelector("#tracks-table-configuration");

  const requiredElements = [
    tableBody,
    tableStatus,
    pageStatus,
    loadButton,
    saveButton,
    clearButton,
    filtersButton,
    loadInput,
    previousPageButton,
    nextPageButton,
    filterDialog,
    filterForm,
    filterList,
    filterCancelButton,
    detailsDialog,
    detailsTitle,
    detailsList,
    detailsPreviousButton,
    detailsNextButton,
    errorDialog,
    errorMessage,
    overwriteDialog,
    overwriteList
  ];

  if (requiredElements.some((element) => !element)) {
    console.error("The tracks table markup is incomplete.");
    return;
  }

  let configuration;
  let columns = [];
  let columnsByField = new Map();
  let dataColumns = [];
  let filters = [];
  let records = [];
  let catalogueMetadata = new Map();
  let filterValues = {};
  let pageIndex = 1;
  let sortState = { field: "", direction: "ascending" };
  let configurationReady = false;
  let fileOperationBusy = false;
  let currentDetailsRecordId = "";
  let errorReturnFocus = null;
  let filterReturnFocus = null;
  let detailsReturnFocus = null;
  let textFilterUpdateInProgress = false;

  const numericFilterTimers = new Map();
  const textCollator = new Intl.Collator(document.documentElement.lang || "en", {
    sensitivity: "base",
    numeric: false
  });

  initialize();

  async function initialize() {
    updateActionAvailability();

    try {
      configuration = await loadConfiguration();
      validateConfiguration(configuration);
      prepareConfigurationState();
      bindEvents();
      configurationReady = true;
      updateActionAvailability();
      renderTable();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "The table configuration could not be loaded.";
      showErrorDialog(message, loadButton);
      tableStatus.textContent = "Table configuration unavailable";
    }
  }

  async function loadConfiguration() {
    if (window.location.protocol === "file:") {
      if (!configurationElement) {
        throw new Error(
          "The local table configuration is missing from this page."
        );
      }

      try {
        return JSON.parse(configurationElement.textContent);
      } catch {
        throw new Error("The local table configuration is not valid JSON.");
      }
    }

    const configurationUrl = new URL("tracks-table.json", window.location.href);
    const response = await fetch(configurationUrl, { cache: "no-cache" });

    if (!response.ok) {
      throw new Error(
        `The local table configuration could not be loaded (${response.status}).`
      );
    }

    try {
      return await response.json();
    } catch {
      throw new Error("The local table configuration is not valid JSON.");
    }
  }

  function validateConfiguration(candidate) {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
      throw new Error("The table configuration must be a JSON object.");
    }

    if (!Array.isArray(candidate.columns) || candidate.columns.length === 0) {
      throw new Error("The table configuration does not contain columns.");
    }

    if (candidate.data?.recordFormat !== "catalogue-envelope") {
      throw new Error("The tracks table requires a catalogue-envelope data format.");
    }

    if (!candidate.data.envelope) {
      throw new Error("The table configuration does not define an envelope.");
    }

    if (
      candidate.data.save?.mode !== "grouped-catalogues" ||
      !Array.isArray(candidate.data.save.groupBy) ||
      candidate.data.save.groupBy.length === 0 ||
      typeof candidate.data.save.fileNameTemplate !== "string" ||
      !candidate.data.save.fileNameTemplate.endsWith(".json") ||
      candidate.data.save.overwrite !== "confirm"
    ) {
      throw new Error("The table configuration does not define grouped catalogue saving.");
    }

    if (
      candidate.data.loadMode !== "merge" ||
      candidate.data.mergeMode !== "upsert-by-identity" ||
      candidate.data.duplicateIdentity !== "last-loaded-wins" ||
      candidate.validation?.applyDefaults !== true
    ) {
      throw new Error("The table configuration does not define the required merge policy.");
    }

    if (
      typeof candidate.overwriteDialog?.title !== "string" ||
      typeof candidate.overwriteDialog?.cancelLabel !== "string" ||
      typeof candidate.overwriteDialog?.overwriteLabel !== "string"
    ) {
      throw new Error("The table configuration does not define overwrite confirmation labels.");
    }

    if (
      candidate.details?.fieldSet !== "all-configured-columns" ||
      candidate.details?.fieldOrder !== "configuration" ||
      candidate.details?.presentation?.backdrop !== "translucent-page" ||
      candidate.details?.presentation?.transitionDurationMs !== 1000
    ) {
      throw new Error("The table configuration does not define the required details presentation.");
    }

    const envelope = candidate.data.envelope;
    if (
      typeof envelope.versionField !== "string" ||
      typeof envelope.manufacturerField !== "string" ||
      typeof envelope.targetField !== "string" ||
      typeof envelope.recordsField !== "string" ||
      !/^\d+\.\d+\.\d+$/.test(envelope.formatVersion || "") ||
      !Array.isArray(envelope.targetFields) ||
      envelope.targetFields.length === 0
    ) {
      throw new Error("The table configuration contains an invalid catalogue envelope.");
    }

    for (const field of envelope.targetFields) {
      if (
        typeof field?.field !== "string" ||
        !["text", "numeric"].includes(field?.type)
      ) {
        throw new Error("The catalogue target fields are invalid.");
      }
    }

    if (
      !Array.isArray(candidate.recordIdentityFields) ||
      candidate.recordIdentityFields.length === 0
    ) {
      throw new Error("The table configuration does not define record identity fields.");
    }

    if (!Number.isInteger(candidate.paging?.pageSize) || candidate.paging.pageSize < 10) {
      throw new Error("The table page size must be an integer of at least 10.");
    }

    const uniqueFields = new Set();
    for (const column of candidate.columns) {
      if (
        typeof column?.field !== "string" ||
        typeof column?.label !== "string" ||
        !["text", "numeric"].includes(column?.type) ||
        !["data", "target", "manufacturer"].includes(column?.source) ||
        typeof column.required !== "boolean"
      ) {
        throw new Error("Every table column must have a field, label, and valid type.");
      }

      if (
        column.source === "data" &&
        !column.required &&
        !Object.hasOwn(column, "default")
      ) {
        throw new Error(
          `The optional data column "${column.field}" does not define a default.`
        );
      }

      if (
        Object.hasOwn(column, "default") &&
        (
          column.type === "numeric" &&
          (typeof column.default !== "number" || !Number.isFinite(column.default))
          ||
          column.type === "text" &&
          typeof column.default !== "string"
        )
      ) {
        throw new Error(
          `The data column "${column.field}" has an invalid default.`
        );
      }

      if (uniqueFields.has(column.field)) {
        throw new Error(`The table configuration contains the duplicate field "${column.field}".`);
      }
      uniqueFields.add(column.field);
    }

    if (!uniqueFields.has(candidate.recordIdField)) {
      throw new Error("The configured record identifier is not a table field.");
    }

    for (const field of candidate.recordIdentityFields) {
      if (!uniqueFields.has(field)) {
        throw new Error(`The identity field "${field}" is not a table field.`);
      }
    }

    for (const field of candidate.data.save.groupBy) {
      if (!uniqueFields.has(field)) {
        throw new Error(`The Save grouping field "${field}" is not a table field.`);
      }
    }

    if (!candidate.columns.some((column) => column.source === "data")) {
      throw new Error("The table configuration does not contain component data columns.");
    }

    if (!Array.isArray(candidate.filters)) {
      throw new Error("The table configuration does not contain a filter list.");
    }

    for (const filter of candidate.filters) {
      const expectedControl =
        filter?.enumeration
          ? "select"
          : filter?.type === "numeric"
            ? "number"
            : "search";
      if (
        !uniqueFields.has(filter?.field) ||
        !["text", "numeric"].includes(filter?.type) ||
        filter.control !== expectedControl ||
        (
          filter.type === "numeric" &&
          !filter.enumeration &&
          (
            !Number.isInteger(filter.debounceMs) ||
            filter.debounceMs < 2000
          )
        )
      ) {
        throw new Error("A configured filter does not map to a valid table field.");
      }

      if (
        filter.enumeration &&
        (
          !Array.isArray(filter.enumValues) ||
          filter.enumValues.length === 0
        )
      ) {
        throw new Error(`The filter "${filter.field}" does not define enum values.`);
      }
    }

    if (
      !candidate.sorting ||
      !Array.isArray(candidate.sorting.sortableFields) ||
      !candidate.sorting.sortableFields.includes(candidate.sorting.defaultField) ||
      !["ascending", "descending"].includes(candidate.sorting.defaultDirection)
    ) {
      throw new Error("The table sorting configuration is invalid.");
    }
  }

  function prepareConfigurationState() {
    columns = configuration.columns;
    columnsByField = new Map(columns.map((column) => [column.field, column]));
    dataColumns = columns.filter((column) => column.source === "data");
    filters = configuration.filters;
    filterValues = Object.fromEntries(filters.map((filter) => [filter.field, ""]));
    sortState = {
      field: configuration.sorting.defaultField,
      direction: configuration.sorting.defaultDirection
    };

    const hiddenFilterDialog = configuration.hiddenFilterDialog;
    filtersButton.textContent = hiddenFilterDialog.triggerLabel;
    filterDialog.querySelector("#tracks-filter-dialog-title").textContent =
      hiddenFilterDialog.title;

    const errorDialogTitle = configuration.dataErrorDialog.title;
    errorDialog.querySelector("#tracks-error-title").textContent =
      errorDialogTitle;

    const overwriteConfiguration = configuration.overwriteDialog;
    overwriteDialog.querySelector("#tracks-overwrite-title").textContent =
      overwriteConfiguration.title;
    overwriteDialog.querySelector('[value="cancel"]').textContent =
      overwriteConfiguration.cancelLabel;
    overwriteDialog.querySelector('[value="overwrite"]').textContent =
      overwriteConfiguration.overwriteLabel;

    detailsPreviousButton.textContent =
      configuration.details.presentation.previousLabel;
    detailsNextButton.textContent =
      configuration.details.presentation.nextLabel;
    detailsDialog.querySelector('[value="close"]').textContent =
      configuration.details.presentation.closeLabel;

    for (const sortButton of root.querySelectorAll("[data-sort-field]")) {
      const field = sortButton.dataset.sortField;
      if (!configuration.sorting.sortableFields.includes(field)) {
        sortButton.disabled = true;
        continue;
      }
      sortButton.addEventListener("click", () => {
        changeSort(field);
      });
    }

    prepareInlineFilterControls();
  }

  function bindEvents() {
    loadButton.addEventListener("click", chooseDataFiles);
    loadInput.addEventListener("change", () => {
      const files = Array.from(loadInput.files || []);
      loadInput.value = "";
      if (files.length > 0) {
        loadDataFiles(files, loadButton);
      }
    });
    saveButton.addEventListener("click", saveRecords);
    clearButton.addEventListener("click", clearRecords);
    filtersButton.addEventListener("click", openFilterDialog);
    filterCancelButton.addEventListener("click", () => {
      filterDialog.close("cancel");
    });
    filterForm.addEventListener("submit", applyFilterDialog);
    filterDialog.addEventListener("close", restoreFilterDialogFocus);
    tableBody.addEventListener("click", handleRowAction);
    previousPageButton.addEventListener("click", () => changePage(-1));
    nextPageButton.addEventListener("click", () => changePage(1));
    detailsPreviousButton.addEventListener("click", () => changeDetailsRecord(-1));
    detailsNextButton.addEventListener("click", () => changeDetailsRecord(1));
    detailsDialog.addEventListener("close", restoreDetailsFocus);
    errorDialog.addEventListener("close", restoreErrorFocus);
  }

  function prepareInlineFilterControls() {
    for (const filter of filters) {
      const control = root.querySelector(`[data-filter-control="${filter.field}"]`);
      if (!control) {
        continue;
      }

      if (filter.enumeration) {
        populateSelectControl(control, filter);
        control.addEventListener("change", () => {
          const value = readFilterControl(filter, control);
          if (!value.valid) {
            markFilterControlInvalid(control);
            return;
          }
          markFilterControlValid(control);
          setFilterValue(filter.field, value.value);
        });
        continue;
      }

      if (filter.type === "text") {
        control.addEventListener("input", () => {
          handleTextFilterInput(filter, control);
        });
        continue;
      }

      control.addEventListener("input", () => {
        handleNumericFilterInput(filter, control);
      });
    }
  }

  function populateSelectControl(control, filter) {
    control.replaceChildren();
    const emptyOption = document.createElement("option");
    emptyOption.value = "";
    emptyOption.textContent = filter.emptyLabel || "All";
    control.append(emptyOption);

    const values = [...(filter.enumValues || [])];
    if (filter.enumSort === "numeric") {
      values.sort((left, right) => Number(left.value) - Number(right.value));
    } else {
      values.sort((left, right) => textCollator.compare(left.label, right.label));
    }

    for (const item of values) {
      const option = document.createElement("option");
      option.value = String(item.value);
      option.textContent = item.label;
      control.append(option);
    }

    control.value = filterValues[filter.field] || "";
  }

  function setFilterValue(field, value) {
    filterValues[field] = value;
    pageIndex = 1;
    syncInlineFilterControls();
    renderTable();
  }

  function syncInlineFilterControls() {
    for (const filter of filters) {
      const control = root.querySelector(`[data-filter-control="${filter.field}"]`);
      if (control) {
        control.value = filterValues[filter.field] || "";
      }
    }
  }

  function handleTextFilterInput(filter, control) {
    if (textFilterUpdateInProgress) {
      return;
    }

    const result = readFilterControl(filter, control);
    if (!result.valid) {
      markFilterControlInvalid(control);
      return;
    }

    textFilterUpdateInProgress = true;
    control.readOnly = true;
    markFilterControlValid(control);

    try {
      setFilterValue(filter.field, result.value);
    } finally {
      queueMicrotask(() => {
        control.readOnly = false;
        textFilterUpdateInProgress = false;
      });
    }
  }

  function handleNumericFilterInput(filter, control) {
    const existingTimer = numericFilterTimers.get(filter.field);
    if (existingTimer) {
      window.clearTimeout(existingTimer);
      numericFilterTimers.delete(filter.field);
    }

    const result = readFilterControl(filter, control);
    if (!result.valid) {
      markFilterControlInvalid(control);
      return;
    }

    markFilterControlValid(control);
    const timer = window.setTimeout(() => {
      setFilterValue(filter.field, result.value);
      numericFilterTimers.delete(filter.field);
    }, filter.debounceMs);
    numericFilterTimers.set(filter.field, timer);
  }

  function readFilterControl(filter, control) {
    const raw = control.value;

    if (filter.type === "numeric" && control.validity.badInput) {
      return { valid: false, value: "" };
    }

    if (raw === "") {
      return { valid: true, value: "" };
    }

    if (filter.enumeration) {
      const accepted = new Set(
        (filter.enumValues || []).map((item) => String(item.value))
      );
      return accepted.has(raw)
        ? { valid: true, value: raw }
        : { valid: false, value: "" };
    }

    if (filter.type === "numeric") {
      const parsed = Number(raw);
      if (!control.validity.valid || !Number.isFinite(parsed)) {
        return { valid: false, value: "" };
      }
      return { valid: true, value: raw };
    }

    return { valid: true, value: raw };
  }

  function markFilterControlInvalid(control) {
    control.setAttribute("aria-invalid", "true");
  }

  function markFilterControlValid(control) {
    control.removeAttribute("aria-invalid");
  }

  function changeSort(field) {
    if (sortState.field === field) {
      sortState.direction =
        sortState.direction === "ascending" ? "descending" : "ascending";
    } else {
      sortState = { field, direction: "ascending" };
    }

    pageIndex = 1;
    renderTable();
  }

  function getProcessedRecords() {
    const result = records.filter(matchesAllFilters);
    const column = columnsByField.get(sortState.field);

    if (!column) {
      return result;
    }

    const direction = sortState.direction === "ascending" ? 1 : -1;
    return result.slice().sort((left, right) => {
      if (column.type === "numeric") {
        return (Number(left[column.field]) - Number(right[column.field])) * direction;
      }

      return (
        textCollator.compare(
          String(left[column.field]),
          String(right[column.field])
        ) * direction
      );
    });
  }

  function matchesAllFilters(record) {
    return filters.every((filter) => {
      const filterValue = filterValues[filter.field];
      if (filterValue === "") {
        return true;
      }

      const recordValue = record[filter.field];

      if (filter.type === "numeric") {
        return Number(recordValue) === Number(filterValue);
      }

      const normalizedRecord = normalizeText(recordValue);
      const normalizedFilter = normalizeText(filterValue);

      if (filter.enumeration || filter.match === "exact") {
        return normalizedRecord === normalizedFilter;
      }

      const formattedRecord = normalizeText(formatValue(columnFor(filter.field), recordValue));
      return (
        normalizedRecord.startsWith(normalizedFilter) ||
        formattedRecord.startsWith(normalizedFilter)
      );
    });
  }

  function normalizeText(value) {
    return String(value).normalize("NFKC").toLocaleLowerCase();
  }

  function columnFor(field) {
    return columnsByField.get(field);
  }

  function renderTable() {
    const processedRecords = getProcessedRecords();
    const pageSize = configuration.paging.pageSize;
    const pageCount = Math.max(1, Math.ceil(processedRecords.length / pageSize));
    pageIndex = Math.min(Math.max(pageIndex, 1), pageCount);

    const start = (pageIndex - 1) * pageSize;
    const visibleRecords = processedRecords.slice(start, start + pageSize);
    renderRows(visibleRecords);
    updateSortState();
    updatePagination(processedRecords.length, pageCount);
    updateActionAvailability();
    updateTableStatus(processedRecords.length);
  }

  function renderRows(visibleRecords) {
    const fragment = document.createDocumentFragment();

    if (visibleRecords.length === 0) {
      const row = document.createElement("tr");
      row.className = "table-empty-row";

      for (const column of columns) {
        const cell = document.createElement("td");
        cell.classList.add(column.className);
        if (column.type === "numeric") {
          cell.classList.add("column--numeric");
        }
        row.append(cell);
      }

      const actionCell = document.createElement("td");
      actionCell.className = "column--action";
      row.append(actionCell);
      fragment.append(row);
    } else {
      for (const record of visibleRecords) {
        fragment.append(renderRecordRow(record));
      }
    }

    tableBody.replaceChildren(fragment);
  }

  function renderRecordRow(record) {
    const row = document.createElement("tr");
    row.dataset.recordId = recordIdentityKey(record);

    for (const column of columns) {
      const cell = document.createElement(column.field === configuration.recordIdField ? "th" : "td");
      cell.classList.add(column.className);
      if (column.field === configuration.recordIdField) {
        cell.scope = "row";
      }
      if (column.type === "numeric") {
        cell.classList.add("column--numeric");
      }
      cell.textContent = formatValue(column, record[column.field]);
      cell.title = String(record[column.field]);
      row.append(cell);
    }

    const actionCell = document.createElement("td");
    actionCell.className = "column--action";
    const detailsButton = document.createElement("button");
    detailsButton.type = "button";
    detailsButton.className = "row-details-button";
    detailsButton.dataset.detailRecordId = recordIdentityKey(record);
    const identityLabel = configuration.recordIdentityFields
      .map((field) => `${columnsByField.get(field).label}: ${record[field]}`)
      .join(", ");
    detailsButton.setAttribute(
      "aria-label",
      `Show details for ${identityLabel}`
    );
    detailsButton.textContent = configuration.actions.find(
      (action) => action.name === "details"
    )?.label || "Show details";
    actionCell.append(detailsButton);
    row.append(actionCell);

    return row;
  }

  function formatValue(column, value) {
    const text = String(value);
    if (column?.formatter === "humanize-identifier") {
      return text
        .split("_")
        .map((word) => word ? `${word[0].toLocaleUpperCase()}${word.slice(1)}` : word)
        .join(" ");
    }
    return text;
  }

  function updateSortState() {
    for (const heading of root.querySelectorAll("[data-sort-heading]")) {
      const field = heading.dataset.sortHeading;
      const button = heading.querySelector("[data-sort-field]");
      const column = columnsByField.get(field);
      const isActive = field === sortState.field;

      if (isActive) {
        heading.setAttribute("aria-sort", sortState.direction);
        heading.dataset.sortDirection = sortState.direction;
      } else {
        heading.removeAttribute("aria-sort");
        heading.dataset.sortDirection = "";
      }

      button.setAttribute(
        "aria-label",
        isActive
          ? `Sort by ${column.label}, currently ${sortState.direction}`
          : `Sort by ${column.label}, ascending`
      );
    }
  }

  function updatePagination(recordCount, pageCount) {
    pageStatus.textContent =
      `Page ${pageIndex} of ${pageCount} · ${recordCount} ${recordCount === 1 ? "record" : "records"}`;
    previousPageButton.disabled = pageIndex <= 1;
    nextPageButton.disabled = pageIndex >= pageCount;
  }

  function updateTableStatus(matchCount) {
    if (records.length === 0) {
      tableStatus.textContent = "No data loaded";
      return;
    }

    if (matchCount === 0) {
      tableStatus.textContent = "No records match the current filters";
      return;
    }

    tableStatus.textContent =
      `${matchCount} of ${records.length} records shown`;
  }

  function updateActionAvailability() {
    const hasRecords = records.length > 0;
    loadButton.disabled = !configurationReady || fileOperationBusy;
    saveButton.disabled = !configurationReady || fileOperationBusy || !hasRecords;
    clearButton.disabled = !configurationReady || fileOperationBusy || !hasRecords;
    filtersButton.disabled = !configurationReady || filters.length === 0;
  }

  function changePage(offset) {
    pageIndex += offset;
    renderTable();
  }

  function handleRowAction(event) {
    const button = event.target.closest("[data-detail-record-id]");
    if (!button) {
      return;
    }

    openDetails(button.dataset.detailRecordId, button);
  }

  async function chooseDataFiles() {
    if (
      window.location.protocol === "file:" ||
      !window.showOpenFilePicker
    ) {
      loadInput.click();
      return;
    }

    try {
      const handles = await window.showOpenFilePicker({
        multiple: true,
        types: [
          {
            description: "JSON track data",
            accept: { "application/json": [".json"] }
          }
        ]
      });
      const files = await Promise.all(handles.map((handle) => handle.getFile()));
      await loadDataFiles(files, loadButton);
    } catch (error) {
      if (error?.name === "AbortError") {
        return;
      }

      if (["SecurityError", "NotAllowedError", "TypeError"].includes(error?.name)) {
        loadInput.click();
        return;
      }

      showErrorDialog(error.message || "The data files could not be opened.", loadButton);
    }
  }

  async function loadDataFiles(files, returnFocus) {
    if (files.length === 0) {
      return;
    }

    fileOperationBusy = true;
    root.setAttribute("aria-busy", "true");
    tableStatus.textContent = "Loading and validating data…";
    updateActionAvailability();

    try {
      const candidateRecords = [];
      const candidateCatalogueMetadata = new Map(catalogueMetadata);

      for (const file of files) {
        let source;
        try {
          source = await file.text();
        } catch {
          throw new Error(`${file.name} could not be read.`);
        }

        let parsed;
        try {
          parsed = JSON.parse(source);
        } catch {
          throw new Error(`${file.name} could not be read as JSON.`);
        }

        const catalogueRecords = parseCatalogue(
          parsed,
          file.name,
          candidateCatalogueMetadata
        );
        candidateRecords.push(...catalogueRecords);
      }

      const mergedRecords = mergeRecordsByIdentity(records, candidateRecords);
      records = mergedRecords;
      catalogueMetadata = retainActiveCatalogueMetadata(
        candidateCatalogueMetadata,
        mergedRecords
      );
      pageIndex = 1;
      closeDetailsDialog();
      renderTable();
      tableStatus.textContent =
        `Merged ${candidateRecords.length} ${candidateRecords.length === 1 ? "record" : "records"} from ${files.length} ${files.length === 1 ? "file" : "files"}; ${records.length} in memory`;
    } catch (error) {
      renderTable();
      showErrorDialog(
        error instanceof Error
          ? error.message
          : "The selected data could not be loaded.",
        returnFocus
      );
    } finally {
      fileOperationBusy = false;
      root.removeAttribute("aria-busy");
      updateActionAvailability();
    }
  }

  function parseCatalogue(catalogue, fileName, candidateCatalogueMetadata) {
    const envelope = configuration.data.envelope;
    const recordsField = envelope.recordsField;

    if (!catalogue || typeof catalogue !== "object" || Array.isArray(catalogue)) {
      throw new Error(`${fileName} must contain one catalogue object.`);
    }

    const version = catalogue[envelope.versionField];
    if (
      typeof version !== "string" ||
      !/^\d+\.\d+\.\d+$/.test(version)
    ) {
      throw new Error(
        `${fileName} has an invalid "${envelope.versionField}" value.`
      );
    }
    if (version !== envelope.formatVersion) {
      throw new Error(
        `${fileName} uses version ${version}; expected ${envelope.formatVersion}.`
      );
    }

    const manufacturer = catalogue[envelope.manufacturerField];
    if (typeof manufacturer !== "string" || manufacturer.trim() === "") {
      throw new Error(
        `${fileName} has an invalid "${envelope.manufacturerField}" value.`
      );
    }

    const target = catalogue[envelope.targetField];
    if (!target || typeof target !== "object" || Array.isArray(target)) {
      throw new Error(
        `${fileName} has no valid "${envelope.targetField}" object.`
      );
    }
    validateTarget(target, fileName);

    const componentRecords = catalogue[recordsField];
    if (!Array.isArray(componentRecords)) {
      throw new Error(`${fileName} must contain a "${recordsField}" array.`);
    }

    const metadata = {
      version,
      manufacturer: manufacturer.trim(),
      target: pickConfiguredFields(target, envelope.targetFields)
    };
    const groupKey = catalogueGroupKey(metadata.manufacturer, metadata.target.scale);
    const existingMetadata = candidateCatalogueMetadata.get(groupKey);

    if (
      existingMetadata &&
      !sameCatalogueMetadata(existingMetadata, metadata)
    ) {
      throw new Error(
        `${fileName} conflicts with another loaded file for manufacturer "${metadata.manufacturer}" and scale "${metadata.target.scale}".`
      );
    }
    candidateCatalogueMetadata.set(groupKey, metadata);

    return componentRecords.map((record, index) => {
      const normalizedRecord = validateDataRecord(record, fileName, index + 1);
      const row = {};

      for (const column of dataColumns) {
        row[column.field] = normalizedRecord[column.field];
      }

      row.manufacturer = metadata.manufacturer;
      for (const column of columns.filter((item) => item.source === "target")) {
        row[column.field] = metadata.target[column.field];
      }

      return row;
    });
  }

  function validateTarget(target, fileName) {
    const targetFields = configuration.data.envelope.targetFields;

    for (const definition of targetFields) {
      if (!Object.hasOwn(target, definition.field)) {
        throw new Error(
          `${fileName}: target is missing "${definition.field}".`
        );
      }

      const value = target[definition.field];
      if (
        definition.type === "numeric" &&
        (typeof value !== "number" || !Number.isFinite(value))
      ) {
        throw new Error(
          `${fileName}: target "${definition.field}" must be a number.`
        );
      }
      if (
        definition.type === "text" &&
        (typeof value !== "string" || value.trim() === "")
      ) {
        throw new Error(
          `${fileName}: target "${definition.field}" must be non-empty text.`
        );
      }
      if (
        Array.isArray(definition.allowedValues) &&
        !definition.allowedValues.includes(value)
      ) {
        throw new Error(
          `${fileName}: target "${definition.field}" has an unsupported value.`
        );
      }
    }

    if (target.gauge_mm <= 0) {
      throw new Error(`${fileName}: target "gauge_mm" must be greater than zero.`);
    }
    if (target.scale === "H0" && target.scale_ratio !== "1:87") {
      throw new Error(
        `${fileName}: H0 target "scale_ratio" must be "1:87".`
      );
    }
  }

  function validateDataRecord(record, fileName, recordNumber) {
    if (!record || typeof record !== "object" || Array.isArray(record)) {
      throw new Error(`${fileName}: record ${recordNumber} must be an object.`);
    }

    const normalized = {};

    for (const column of dataColumns) {
      let value;
      if (Object.hasOwn(record, column.field)) {
        value = record[column.field];
      } else if (!column.required && Object.hasOwn(column, "default")) {
        value = column.default;
      } else {
        throw new Error(
          `${fileName}: record ${recordNumber} is missing "${column.label}".`
        );
      }

      if (
        column.type === "numeric" &&
        (typeof value !== "number" || !Number.isFinite(value))
      ) {
        throw new Error(
          `${fileName}: record ${recordNumber}, "${column.label}", must be a number.`
        );
      }

      if (column.type === "text" && typeof value !== "string") {
        throw new Error(
          `${fileName}: record ${recordNumber}, "${column.label}", must be text.`
        );
      }

      if (
        Array.isArray(column.allowedValues) &&
        !(column.allowEmpty && value === "") &&
        !column.allowedValues.includes(value)
      ) {
        throw new Error(
          `${fileName}: record ${recordNumber}, "${column.label}", has an unsupported value.`
        );
      }

      normalized[column.field] = value;
    }

    const recordId = normalized[configuration.recordIdField];
    if (
      recordId === "" ||
      (typeof recordId === "string" && recordId.trim() === "") ||
      recordId === null ||
      typeof recordId === "undefined"
    ) {
      throw new Error(
        `${fileName}: record ${recordNumber} has no valid record identifier.`
      );
    }

    if (normalized.length_mm <= 0) {
      throw new Error(
        `${fileName}: record ${recordNumber}, "Length MM", must be greater than zero.`
      );
    }
    if (
      normalized.section_type === "straight" &&
      normalized.angle_degrees !== 0
    ) {
      throw new Error(
        `${fileName}: record ${recordNumber}, a straight section must have an angle of zero.`
      );
    }

    for (const filter of filters) {
      if (!filter.enumeration) {
        continue;
      }

      const acceptedValues = new Set(
        filter.enumValues.map((item) => String(item.value))
      );
      const value = normalized[filter.field];
      const column = columnsByField.get(filter.field);
      if (
        !(column?.allowEmpty && value === "") &&
        !acceptedValues.has(String(value))
      ) {
        throw new Error(
          `${fileName}: record ${recordNumber}, "${filter.label}", has an unsupported value.`
        );
      }
    }

    return normalized;
  }

  function pickConfiguredFields(value, definitions) {
    return Object.fromEntries(
      definitions.map((definition) => [definition.field, value[definition.field]])
    );
  }

  function sameCatalogueMetadata(left, right) {
    return (
      left.version === right.version &&
      left.manufacturer === right.manufacturer &&
      JSON.stringify(left.target) === JSON.stringify(right.target)
    );
  }

  function catalogueGroupKey(manufacturer, scale) {
    return JSON.stringify([manufacturer, scale]);
  }

  function retainActiveCatalogueMetadata(metadata, activeRecords) {
    const activeGroupKeys = new Set(
      activeRecords.map((record) =>
        catalogueGroupKey(record.manufacturer, record.scale)
      )
    );

    return new Map(
      Array.from(metadata).filter(([groupKey]) =>
        activeGroupKeys.has(groupKey)
      )
    );
  }

  function recordIdentityKey(record) {
    return JSON.stringify(
      configuration.recordIdentityFields.map((field) =>
        String(record[field]).trim()
      )
    );
  }

  function mergeRecordsByIdentity(currentRecords, loadedRecords) {
    const merged = new Map(
      currentRecords.map((record) => [recordIdentityKey(record), record])
    );

    for (const record of loadedRecords) {
      merged.set(recordIdentityKey(record), record);
    }

    return Array.from(merged.values());
  }

  async function saveRecords() {
    if (records.length === 0) {
      return;
    }

    if (!window.showDirectoryPicker) {
      showErrorDialog(
        "This browser cannot select a writable folder. Use a browser with the File System Access directory picker.",
        saveButton
      );
      return;
    }

    fileOperationBusy = true;
    updateActionAvailability();

    try {
      const directory = await window.showDirectoryPicker({ mode: "readwrite" });
      const files = buildCatalogueFiles();
      const existing = await findExistingFiles(directory, files);

      if (existing.length > 0) {
        const overwrite = await requestOverwritePermission(existing);
        if (!overwrite) {
          tableStatus.textContent = "Save cancelled; no catalogue files changed";
          return;
        }
      }

      for (const catalogueFile of files) {
        const fileHandle = await directory.getFileHandle(
          catalogueFile.name,
          { create: true }
        );
        const writable = await fileHandle.createWritable();
        await writable.write(
          `${JSON.stringify(catalogueFile.catalogue, null, 2)}\n`
        );
        await writable.close();
      }

      tableStatus.textContent =
        `Saved ${records.length} ${records.length === 1 ? "record" : "records"} to ${files.length} ${files.length === 1 ? "catalogue file" : "catalogue files"}`;
    } catch (error) {
      if (error?.name === "AbortError") {
        tableStatus.textContent = "Save cancelled; no catalogue files changed";
      } else {
        showErrorDialog(
          error instanceof Error
            ? `The table data could not be saved: ${error.message}`
            : "The table data could not be saved.",
          saveButton
        );
      }
    } finally {
      fileOperationBusy = false;
      updateActionAvailability();
      if (!errorDialog.open) {
        window.setTimeout(() => saveButton.focus(), 0);
      }
    }
  }

  function buildCatalogueFiles() {
    const saveConfiguration = configuration.data.save;
    if (saveConfiguration.mode !== "grouped-catalogues") {
      throw new Error("This table does not define grouped catalogue saving.");
    }

    const groups = new Map();
    for (const record of records) {
      const groupKey = JSON.stringify(
        saveConfiguration.groupBy.map((field) => String(record[field]))
      );
      const metadataKey = catalogueGroupKey(
        record.manufacturer,
        record.scale
      );
      const metadata = catalogueMetadata.get(metadataKey);

      if (!metadata) {
        throw new Error(
          `No catalogue metadata is available for manufacturer "${record.manufacturer}" and scale "${record.scale}".`
        );
      }

      if (!groups.has(groupKey)) {
        groups.set(groupKey, {
          metadata,
          values: Object.fromEntries(
            saveConfiguration.groupBy.map((field) => [field, record[field]])
          ),
          records: []
        });
      }

      groups.get(groupKey).records.push(record);
    }

    const usedFileNames = new Set();
    const files = [];

    for (const group of groups.values()) {
      const fileName = renderFileName(
        saveConfiguration.fileNameTemplate,
        group.values
      );

      if (usedFileNames.has(fileName)) {
        throw new Error(
          `More than one catalogue group maps to the file name "${fileName}".`
        );
      }
      usedFileNames.add(fileName);

      const catalogue = {
        [configuration.data.envelope.versionField]:
          group.metadata.version,
        [configuration.data.envelope.manufacturerField]:
          group.metadata.manufacturer,
        [configuration.data.envelope.targetField]: {
          ...group.metadata.target
        },
        [configuration.data.envelope.recordsField]:
          group.records.map((record) =>
            Object.fromEntries(
              dataColumns.map((column) => [column.field, record[column.field]])
            )
          )
      };

      files.push({ name: fileName, catalogue });
    }

    return files;
  }

  function renderFileName(template, values) {
    const output = template.replace(/\{([^}]+)\}/g, (match, field) => {
      if (!Object.hasOwn(values, field)) {
        throw new Error(
          `The catalogue filename template refers to unknown field "${field}".`
        );
      }
      return safeFileSegment(String(values[field]));
    });

    if (
      output.includes("/") ||
      output.includes("\\") ||
      !output.endsWith(".json")
    ) {
      throw new Error(
        `The generated catalogue filename "${output}" is not a safe JSON filename.`
      );
    }
    return output;
  }

  function safeFileSegment(value) {
    const safe = value
      .trim()
      .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-")
      .replace(/-+/g, "-")
      .replace(/[. ]+$/g, "");

    if (safe === "") {
      throw new Error("A catalogue file name would contain an empty segment.");
    }
    return safe;
  }

  async function findExistingFiles(directory, files) {
    const existing = [];

    for (const file of files) {
      try {
        await directory.getFileHandle(file.name);
        existing.push(file.name);
      } catch (error) {
        if (error?.name !== "NotFoundError") {
          throw error;
        }
      }
    }

    return existing;
  }

  function requestOverwritePermission(fileNames) {
    overwriteList.replaceChildren(
      ...fileNames.map((fileName) => {
        const item = document.createElement("li");
        item.textContent = fileName;
        return item;
      })
    );

    return new Promise((resolve) => {
      overwriteDialog.addEventListener(
        "close",
        () => {
          resolve(overwriteDialog.returnValue === "overwrite");
        },
        { once: true }
      );
      overwriteDialog.showModal();
    });
  }

  function clearRecords() {
    clearNumericFilterTimers();
    records = [];
    catalogueMetadata.clear();
    pageIndex = 1;
    closeDetailsDialog();
    closeFilterDialog();
    renderTable();
    tableStatus.textContent = "Table data cleared from browser memory";
  }

  function clearNumericFilterTimers() {
    for (const timer of numericFilterTimers.values()) {
      window.clearTimeout(timer);
    }
    numericFilterTimers.clear();
  }

  function openFilterDialog() {
    clearNumericFilterTimers();
    syncInlineFilterControls();
    filterReturnFocus = filtersButton;
    filterList.replaceChildren();

    for (const filter of filters) {
      const row = document.createElement("label");
      row.className = "tracks-filter-row";

      const label = document.createElement("span");
      label.className = "tracks-filter-label";
      label.textContent = filter.label;

      const control = createFilterControl(filter);
      control.className = "tracks-filter-field";
      control.dataset.dialogFilterField = filter.field;
      control.value = filterValues[filter.field] || "";

      row.append(label, control);
      filterList.append(row);
    }

    filterDialog.showModal();
  }

  function createFilterControl(filter) {
    let control;

    if (filter.enumeration) {
      control = document.createElement("select");
      populateSelectControl(control, filter);
      return control;
    }

    control = document.createElement("input");
    control.type = filter.type === "numeric" ? "number" : "search";

    if (filter.type === "numeric") {
      if (Number.isFinite(filter.min)) control.min = String(filter.min);
      if (Number.isFinite(filter.max)) control.max = String(filter.max);
      if (filter.step === "any" || Number.isFinite(filter.step)) {
        control.step = String(filter.step);
      }
    }

    return control;
  }

  function applyFilterDialog(event) {
    event.preventDefault();
    const nextValues = {};
    let firstInvalidControl = null;

    for (const filter of filters) {
      const control = filterList.querySelector(
        `[data-dialog-filter-field="${filter.field}"]`
      );
      const result = readFilterControl(filter, control);

      if (!result.valid) {
        markFilterControlInvalid(control);
        firstInvalidControl ||= control;
      } else {
        markFilterControlValid(control);
        nextValues[filter.field] = result.value;
      }
    }

    if (firstInvalidControl) {
      firstInvalidControl.focus();
      return;
    }

    filterValues = nextValues;
    pageIndex = 1;
    syncInlineFilterControls();
    renderTable();
    filterDialog.close("apply");
  }

  function closeFilterDialog() {
    if (filterDialog.open) {
      filterDialog.close("cancel");
    }
  }

  function restoreFilterDialogFocus() {
    if (filterReturnFocus?.isConnected) {
      filterReturnFocus.focus();
    }
  }

  function openDetails(recordId, returnFocus) {
    currentDetailsRecordId = recordId;
    detailsReturnFocus = returnFocus;
    if (!renderDetails()) {
      return;
    }
    if (!detailsDialog.open) {
      detailsDialog.showModal();
    }
  }

  function renderDetails() {
    const processedRecords = getProcessedRecords();
    const recordIndex = processedRecords.findIndex(
      (record) => recordIdentityKey(record) === currentDetailsRecordId
    );

    if (recordIndex < 0) {
      closeDetailsDialog();
      return false;
    }

    const record = processedRecords[recordIndex];
    detailsTitle.textContent = configuration.details.titleTemplate.replace(
      /\{([^}]+)\}/g,
      (match, field) => String(record[field] ?? match)
    );

    const fragment = document.createDocumentFragment();
    for (const column of columns) {
      const field = document.createElement("div");
      field.className =
        `tracks-detail-field detail-field--${column.field.replaceAll("_", "-")}`;

      const term = document.createElement("dt");
      term.textContent = column.label;
      const description = document.createElement("dd");
      description.textContent = formatValue(column, record[column.field]);
      field.append(term, description);
      fragment.append(field);
    }
    detailsList.replaceChildren(fragment);

    detailsPreviousButton.disabled = recordIndex === 0;
    detailsNextButton.disabled = recordIndex === processedRecords.length - 1;
    return true;
  }

  function changeDetailsRecord(offset) {
    const processedRecords = getProcessedRecords();
    const currentIndex = processedRecords.findIndex(
      (record) => recordIdentityKey(record) === currentDetailsRecordId
    );
    const nextIndex = currentIndex + offset;

    if (nextIndex < 0 || nextIndex >= processedRecords.length) {
      return;
    }

    currentDetailsRecordId = recordIdentityKey(processedRecords[nextIndex]);
    renderDetails();
  }

  function closeDetailsDialog() {
    if (detailsDialog.open) {
      detailsDialog.close("close");
    }
  }

  function restoreDetailsFocus() {
    if (detailsReturnFocus?.isConnected) {
      detailsReturnFocus.focus();
    }
  }

  function showErrorDialog(message, returnFocus = document.activeElement) {
    errorReturnFocus = returnFocus;
    errorMessage.textContent = message;

    if (!errorDialog.open) {
      errorDialog.showModal();
    }
  }

  function restoreErrorFocus() {
    if (errorReturnFocus?.isConnected) {
      errorReturnFocus.focus();
    }
  }

})();
