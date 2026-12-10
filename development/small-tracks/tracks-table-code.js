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
    errorMessage
  ];

  if (requiredElements.some((element) => !element)) {
    console.error("The tracks table markup is incomplete.");
    return;
  }

  let configuration;
  let columns = [];
  let columnsByField = new Map();
  let filters = [];
  let records = [];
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

    if (!Number.isInteger(candidate.paging?.pageSize) || candidate.paging.pageSize < 10) {
      throw new Error("The table page size must be an integer of at least 10.");
    }

    const uniqueFields = new Set();
    for (const column of candidate.columns) {
      if (
        typeof column?.field !== "string" ||
        typeof column?.label !== "string" ||
        !["text", "numeric"].includes(column?.type)
      ) {
        throw new Error("Every table column must have a field, label, and valid type.");
      }

      if (uniqueFields.has(column.field)) {
        throw new Error(`The table configuration contains the duplicate field "${column.field}".`);
      }
      uniqueFields.add(column.field);
    }

    if (!uniqueFields.has(candidate.recordIdField)) {
      throw new Error("The configured record identifier is not a table field.");
    }

    if (!Array.isArray(candidate.filters)) {
      throw new Error("The table configuration does not contain a filter list.");
    }

    for (const filter of candidate.filters) {
      if (
        !uniqueFields.has(filter?.field) ||
        !["text", "numeric"].includes(filter?.type)
      ) {
        throw new Error("A configured filter does not map to a valid table field.");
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
    }, 2000);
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
    row.dataset.recordId = String(record[configuration.recordIdField]);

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
    detailsButton.dataset.detailRecordId = String(record[configuration.recordIdField]);
    detailsButton.setAttribute(
      "aria-label",
      `Show details for ${configuration.recordIdField === "article_number" ? "article " : ""}${record[configuration.recordIdField]}`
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

        if (!Array.isArray(parsed)) {
          throw new Error(`${file.name} must contain one top-level JSON array.`);
        }

        parsed.forEach((record, index) => {
          validateRecord(record, file.name, index + 1);
          candidateRecords.push(record);
        });
      }

      validateUniqueRecordIds(candidateRecords);
      records = candidateRecords;
      pageIndex = 1;
      closeDetailsDialog();
      renderTable();
      tableStatus.textContent =
        `Loaded ${records.length} ${records.length === 1 ? "record" : "records"} from ${files.length} ${files.length === 1 ? "file" : "files"}`;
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

  function validateRecord(record, fileName, recordNumber) {
    if (!record || typeof record !== "object" || Array.isArray(record)) {
      throw new Error(`${fileName}: record ${recordNumber} must be an object.`);
    }

    for (const column of columns) {
      if (!Object.hasOwn(record, column.field)) {
        throw new Error(
          `${fileName}: record ${recordNumber} is missing "${column.label}".`
        );
      }

      const value = record[column.field];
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
    }

    const recordId = record[configuration.recordIdField];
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

    for (const filter of filters) {
      if (!filter.enumeration) {
        continue;
      }

      const acceptedValues = new Set(
        filter.enumValues.map((item) => String(item.value))
      );
      if (!acceptedValues.has(String(record[filter.field]))) {
        throw new Error(
          `${fileName}: record ${recordNumber}, "${filter.label}", has an unsupported value.`
        );
      }
    }
  }

  function validateUniqueRecordIds(candidateRecords) {
    const seen = new Set();
    for (const record of candidateRecords) {
      const value = String(record[configuration.recordIdField]).trim();
      if (seen.has(value)) {
        throw new Error(
          `The ${columnsByField.get(configuration.recordIdField).label} "${value}" appears more than once in the selected files.`
        );
      }
      seen.add(value);
    }
  }

  async function saveRecords() {
    if (records.length === 0) {
      return;
    }

    fileOperationBusy = true;
    updateActionAvailability();

    const json = `${JSON.stringify(records, null, 2)}\n`;
    const suggestedName =
      configuration.data.suggestedSaveName || `${configuration.name}-data.json`;

    try {
      let usedNativePicker = false;

      if (
        window.location.protocol !== "file:" &&
        window.showSaveFilePicker
      ) {
        try {
          const handle = await window.showSaveFilePicker({
            suggestedName,
            types: [
              {
                description: "JSON track data",
                accept: { "application/json": [".json"] }
              }
            ]
          });
          const writable = await handle.createWritable();
          await writable.write(json);
          await writable.close();
          usedNativePicker = true;
        } catch (error) {
          if (error?.name === "AbortError") {
            return;
          }
          if (!["SecurityError", "NotAllowedError", "TypeError"].includes(error?.name)) {
            throw error;
          }
        }
      }

      if (!usedNativePicker) {
        const blob = new Blob([json], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = suggestedName;
        document.body.append(anchor);
        anchor.click();
        anchor.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 0);
      }
      tableStatus.textContent = `Saved ${records.length} ${records.length === 1 ? "record" : "records"}`;
    } catch (error) {
      if (error?.name !== "AbortError") {
        showErrorDialog("The table data could not be saved.", saveButton);
      }
    } finally {
      fileOperationBusy = false;
      updateActionAvailability();
    }
  }

  function clearRecords() {
    for (const timer of numericFilterTimers.values()) {
      window.clearTimeout(timer);
    }
    numericFilterTimers.clear();
    records = [];
    pageIndex = 1;
    closeDetailsDialog();
    closeFilterDialog();
    renderTable();
    tableStatus.textContent = "Table data cleared from browser memory";
  }

  function openFilterDialog() {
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
      if (Number.isFinite(filter.step)) control.step = String(filter.step);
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
    currentDetailsRecordId = String(recordId);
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
      (record) =>
        String(record[configuration.recordIdField]) === currentDetailsRecordId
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
      (record) =>
        String(record[configuration.recordIdField]) === currentDetailsRecordId
    );
    const nextIndex = currentIndex + offset;

    if (nextIndex < 0 || nextIndex >= processedRecords.length) {
      return;
    }

    currentDetailsRecordId = String(
      processedRecords[nextIndex][configuration.recordIdField]
    );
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
