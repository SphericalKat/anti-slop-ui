(() => {
  "use strict";

  const SCHEME_KEY = "anti-slop-scheme";
  const root = document.documentElement;

  // --- Route and appearance -------------------------------------------------

  const savedScheme = readScheme();
  if (savedScheme === "light" || savedScheme === "dark") {
    root.setAttribute("data-color-scheme", savedScheme);
  }
  syncSchemeButtons();
  syncAppearanceControls();
  route();
  addEventListener("hashchange", route);

  // --- Clicks: scheme, dialog, tabs, toast, and the vendor picker ------------

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    if (target.closest('[data-action="toggle-scheme"]')) {
      toggleScheme();
      return;
    }

    const routeLink = target.closest("[data-route]");
    if (routeLink) {
      location.hash = routeLink.getAttribute("href")?.slice(1) ?? "run";
      return;
    }

    const pickerOpener = target.closest("[data-open='picker']");
    if (pickerOpener) {
      event.preventDefault();
      const picker = document.getElementById("picker");
      if (!picker) return;
      const rect = pickerOpener.getBoundingClientRect();
      picker.style.top = `${rect.bottom + 6}px`;
      picker.style.left = `${Math.min(rect.left, innerWidth - 372)}px`;
      picker.hidden = false;
      picker.querySelector("input")?.focus();
      return;
    }

    const opener = target.closest('[data-action="open-dialog"]');
    if (opener) {
      const dialog = document.getElementById(opener.dataset.target ?? "");
      if (dialog && typeof dialog.showModal === "function" && !dialog.open) dialog.showModal();
      return;
    }

    const closer = target.closest('[data-action="close-dialog"]');
    if (closer) {
      closer.closest("dialog")?.close();
      return;
    }

    const tab = target.closest('[data-component="tabs"] [data-slot="tab"]');
    if (tab) {
      selectTab(tab);
      return;
    }

    const toastOpener = target.closest('[data-action="show-toast"]');
    if (toastOpener) {
      const toast = document.getElementById(toastOpener.dataset.target ?? "");
      if (toast) toast.hidden = false;
      return;
    }

    const toastCloser = target.closest('[data-action="dismiss-toast"]');
    if (toastCloser) {
      const toast = toastCloser.closest('[data-component="toast"]');
      if (toast) toast.hidden = true;
    }

    const segment = target.closest(".seg button");
    if (segment) {
      const group = segment.closest(".seg");
      group?.querySelectorAll("button").forEach((button) => button.setAttribute("aria-pressed", String(button === segment)));
    }
  });

  document.addEventListener("click", (event) => {
    const picker = document.getElementById("picker");
    if (picker && !picker.hidden && !picker.contains(event.target) && !(event.target instanceof Element && event.target.closest("[data-open='picker']"))) {
      picker.hidden = true;
    }
  });

  // --- CSV droppers ---------------------------------------------------------

  for (const label of document.querySelectorAll("label.drop")) {
    wireDropper(label);
  }

  // --- Helpers --------------------------------------------------------------

  function readScheme() {
    try {
      return localStorage.getItem(SCHEME_KEY);
    } catch {
      return null;
    }
  }

  function toggleScheme() {
    const next = root.getAttribute("data-color-scheme") === "dark" ? "light" : "dark";
    root.setAttribute("data-color-scheme", next);
    try {
      localStorage.setItem(SCHEME_KEY, next);
    } catch {
      // Some browsers block storage for pages opened from disk.
    }
    syncSchemeButtons();
    syncAppearanceControls();
  }

  function syncSchemeButtons() {
    const dark = root.getAttribute("data-color-scheme") === "dark";
    for (const button of document.querySelectorAll('[data-action="toggle-scheme"]')) {
      button.setAttribute("aria-pressed", String(dark));
      button.textContent = dark ? "Light scheme" : "Dark scheme";
    }
  }

  function syncAppearanceControls() {
    const scheme = document.getElementById("scheme");
    const accent = document.getElementById("accent");
    if (scheme) scheme.value = root.getAttribute("data-color-scheme") ?? "light";
    if (accent) accent.value = root.getAttribute("data-accent") ?? "teal";
  }

  for (const control of document.querySelectorAll("#scheme, #accent")) {
    control.addEventListener("change", () => {
      if (control.id === "scheme") root.setAttribute("data-color-scheme", control.value);
      if (control.id === "accent") root.setAttribute("data-accent", control.value);
      syncAppearanceControls();
    });
  }

  function route() {
    const route = (location.hash || "#run").slice(1);
    const views = document.querySelectorAll("[data-view]");
    if (!views.length) return;
    views.forEach((view) => (view.hidden = view.getAttribute("data-view") !== route));
    document.querySelectorAll("[data-route]").forEach((link) => {
      link.toggleAttribute("aria-current", link.getAttribute("data-route") === route);
    });
  }

  function selectTab(tab) {
    const tabs = tab.closest('[data-component="tabs"]');
    if (!tabs) return;
    for (const other of tabs.querySelectorAll('[data-slot="tab"]')) {
      other.setAttribute("aria-selected", other === tab ? "true" : "false");
    }

    const filter = tab.dataset.filter;
    if (!filter) return;
    const tablist = tab.closest('[role="tablist"]');
    const table = document.getElementById(tablist?.getAttribute("aria-controls") ?? "");
    if (!table) return;

    for (const row of table.querySelectorAll("tbody tr[data-status]")) {
      const status = row.dataset.status;
      const show =
        filter === "all" ||
        (filter === "matched" && status === "pass") ||
        (filter === "review" && (status === "warn" || status === "fail"));
      row.hidden = !show;
    }
  }

  function wireDropper(label) {
    const input = label.querySelector('input[type="file"]');
    if (!input) return;

    const markDragover = (event) => {
      event.preventDefault();
      label.setAttribute("data-state", "dragover");
    };
    const clearDragover = () => {
      if (label.getAttribute("data-state") === "dragover") label.removeAttribute("data-state");
    };

    label.addEventListener("dragenter", markDragover);
    label.addEventListener("dragover", markDragover);
    label.addEventListener("dragleave", clearDragover);
    label.addEventListener("drop", (event) => {
      event.preventDefault();
      clearDragover();
      const files = event.dataTransfer ? Array.from(event.dataTransfer.files) : [];
      processFiles(label, files);
    });
    input.addEventListener("change", () => {
      processFiles(label, Array.from(input.files ?? []));
    });
  }

  async function processFiles(label, files) {
    for (const file of files) {
      await processFile(label, file);
    }
  }

  async function processFile(label, file) {
    if (!file.name.toLowerCase().endsWith(".csv")) {
      showDropError(label, `${file.name}: only CSV files can be read.`);
      return;
    }

    let text;
    try {
      text = await file.text();
    } catch {
      showDropError(label, `${file.name}: the file could not be read.`);
      return;
    }

    const lines = text.replace(/^\uFEFF/, "").split(/\r\n|\r|\n/);
    const columns = (lines[0] ?? "").split(",").map((column) => column.trim().toLowerCase());
    if (!columns.some((column) => column.includes("amount"))) {
      showDropError(label, `${file.name}: no amount column in the header.`);
      return;
    }

    const rows = lines.filter((line) => line.trim() !== "").length - 1;
    clearDropError(label);

    const list = label.parentElement?.querySelector("ul.files");
    if (!list) return;
    const item = document.createElement("li");
    const name = document.createElement("span");
    name.className = "mono";
    name.textContent = file.name;
    const meta = document.createElement("span");
    meta.className = "num";
    meta.textContent = `${rows} rows · ${formatSize(file.size)}`;
    item.append(name, meta);
    list.append(item);
  }

  function showDropError(label, message) {
    label.setAttribute("data-state", "error");
    let error = label.querySelector(".drop-error");
    if (!error) {
      error = document.createElement("span");
      error.className = "drop-error";
      error.setAttribute("role", "alert");
      label.append(error);
    }
    error.textContent = message;
  }

  function clearDropError(label) {
    if (label.getAttribute("data-state") === "error") label.removeAttribute("data-state");
    const error = label.querySelector(".drop-error");
    if (error) error.textContent = "";
  }

  function formatSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    const units = ["KB", "MB", "GB", "TB"];
    let value = bytes / 1024;
    let unit = 0;
    while (value >= 1024 && unit < units.length - 1) {
      value /= 1024;
      unit += 1;
    }
    return `${Math.round(value * 10) / 10} ${units[unit]}`;
  }
})();
