const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/* ── Theme ── */

const systemDark = matchMedia("(prefers-color-scheme: dark)");
const themeButtons = $$("[popovertarget=theme-menu]");

function applyTheme(theme) {
  document.documentElement.dataset.colorScheme = theme === "system" ? (systemDark.matches ? "dark" : "light") : theme;
  for (const item of $$("#theme-menu [role=menuitemradio]")) {
    const checked = item.dataset.value === theme;
    item.setAttribute("aria-checked", String(checked));
    $("[data-slot=menu-item-indicator]", item).toggleAttribute("data-checked", checked);
    if (checked) {
      for (const button of themeButtons) {
        const icon = $("svg", item).cloneNode(true);
        icon.setAttribute("width", "20");
        icon.setAttribute("height", "20");
        button.replaceChildren(icon);
        button.setAttribute("aria-label", `Select theme, current theme is ${theme}`);
      }
    }
  }
}

const savedTheme = () => localStorage.getItem("theme") ?? "system";
systemDark.addEventListener("change", () => applyTheme(savedTheme()));
applyTheme(savedTheme());

/* ── Sidebar ── */

const shell = $(".shell");
$("#sidebar-toggle").addEventListener("click", () => {
  const closed = shell.dataset.sidebar !== "closed";
  shell.dataset.sidebar = closed ? "closed" : "open";
  $(".sidebar").inert = closed;
});
const setDrawer = (open) => (shell.dataset.drawer = open ? "open" : "closed");
$("#drawer-open").addEventListener("click", () => setDrawer(true));
$("#drawer-close").addEventListener("click", () => setDrawer(false));
$(".drawer-scrim").addEventListener("click", () => setDrawer(false));
for (const button of $$(".nav-section > button")) {
  button.addEventListener("click", () => button.setAttribute("aria-expanded", String(button.getAttribute("aria-expanded") !== "true")));
}

/* ── Popup position ── */

function place(popup, anchor, { side = "bottom", align = "start", gap = 4 } = {}) {
  const edge = 5;
  const snap = (value) => Math.round(value * devicePixelRatio) / devicePixelRatio;
  const a = anchor.getBoundingClientRect();
  popup.style.setProperty("--anchor-width", `${a.width}px`);
  popup.style.removeProperty("--available-height");
  const { width: cssWidth, height: cssHeight } = getComputedStyle(popup);
  const width = parseFloat(cssWidth);
  const height = parseFloat(cssHeight);
  const room = { top: a.top - gap - edge, bottom: innerHeight - a.bottom - gap - edge };
  const other = side === "bottom" ? "top" : "bottom";
  const actual = height > room[side] && room[other] > room[side] ? other : side;
  popup.style.setProperty("--available-height", `${room[actual]}px`);
  const start = { start: a.left, center: a.left + (a.width - width) / 2, end: a.right - width }[align];
  const left = snap(clamp(start, edge, Math.max(edge, innerWidth - width - edge)));
  const top = actual === "bottom" ? a.bottom + gap : a.top - gap - Math.min(height, room.top);
  popup.style.translate = `${left}px ${snap(top)}px`;
  const center = a.left + a.width / 2 - left;
  popup.style.setProperty("--transform-origin", `${center}px ${actual === "bottom" ? -gap : height + gap}px`);
  const arrow = $("[data-slot=arrow]", popup);
  if (arrow) {
    arrow.dataset.side = actual;
    arrow.style.left = `${snap(center - 10)}px`;
  }
}

const placed = new Map();
function track(popup, findAnchor, options) {
  popup.addEventListener("toggle", (event) => {
    const anchor = findAnchor();
    if (event.newState === "open") {
      placed.set(popup, () => place(popup, anchor, options));
      place(popup, anchor, options);
    } else placed.delete(popup);
    if (anchor.hasAttribute("aria-expanded")) anchor.setAttribute("aria-expanded", String(event.newState === "open"));
  });
}
const replaceAll = () => placed.forEach((update) => update());
addEventListener("scroll", replaceAll, { capture: true, passive: true });
addEventListener("resize", replaceAll);

/* ── Menus and select ── */

const enabledItems = (popup) => $$("[role^=menuitem], [role=option]", popup).filter((item) => !item.hidden);

function highlight(popup, item) {
  for (const other of enabledItems(popup)) other.toggleAttribute("data-highlighted", other === item);
  item?.scrollIntoView({ block: "nearest" });
}

function step(popup, key) {
  const items = enabledItems(popup);
  const index = items.findIndex((item) => item.hasAttribute("data-highlighted"));
  const next = { ArrowDown: index + 1, ArrowUp: index < 0 ? items.length - 1 : index - 1, Home: 0, End: items.length - 1 }[key];
  if (next === undefined || !items.length) return false;
  highlight(popup, items[(next + items.length) % items.length]);
  return true;
}

function bindList(popup, choose) {
  popup.addEventListener("pointermove", (event) => {
    const item = event.target.closest("[role^=menuitem], [role=option]");
    if (item && (event.movementX || event.movementY)) highlight(popup, item);
  });
  popup.addEventListener("pointerleave", () => highlight(popup, null));
  popup.addEventListener("click", (event) => {
    const item = event.target.closest("[role^=menuitem], [role=option]");
    if (item) choose(item);
  });
}

function bindMenu(popup, options, choose) {
  const triggers = $$(`[popovertarget="${popup.id}"]`);
  const visible = () => triggers.find((trigger) => trigger.offsetWidth) ?? triggers[0];
  const pick = (item) => {
    choose(item);
    popup.hidePopover();
    visible().focus();
  };
  track(popup, visible, options);
  bindList(popup, pick);
  popup.addEventListener("toggle", (event) => {
    highlight(popup, event.newState === "open" ? $("[aria-selected=true]", popup) : null);
    if (event.newState === "open") popup.focus({ preventScroll: true });
  });
  for (const trigger of triggers) {
    trigger.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      popup.showPopover();
      requestAnimationFrame(() => $("[data-highlighted]", popup) ?? step(popup, "Home"));
    });
  }
  popup.addEventListener("keydown", (event) => {
    if (step(popup, event.key)) return event.preventDefault();
    const item = $("[data-highlighted]", popup);
    if ((event.key === "Enter" || event.key === " ") && item) {
      event.preventDefault();
      pick(item);
    } else if (event.key === "Tab") popup.hidePopover();
    else if (event.key.length === 1) {
      const match = enabledItems(popup).find((entry) => entry.textContent.trim().toLowerCase().startsWith(event.key.toLowerCase()));
      if (match) highlight(popup, match);
    }
  });
}

bindMenu($("#theme-menu"), { align: "end", gap: 8 }, (item) => {
  localStorage.setItem("theme", item.dataset.value);
  applyTheme(item.dataset.value);
});
bindMenu($("#add-menu"), { align: "end", gap: 8 }, () => {});
const version = $("#version");
bindMenu($("#version-list"), {}, (item) => {
  setSelected($("#version-list"), item);
  version.removeAttribute("data-placeholder");
  $("[data-slot=select-value]", version).textContent = item.textContent.trim();
});

function setSelected(popup, item) {
  for (const option of $$("[role=option]", popup)) {
    option.setAttribute("aria-selected", String(option === item));
    $("[data-slot=menu-item-indicator]", option).toggleAttribute("data-checked", option === item);
  }
}

/* ── Autocomplete and combobox ── */

function bindFilter(input, anchor, { openOnClick, onPick }) {
  const popup = document.getElementById(input.getAttribute("aria-controls"));
  const isOpen = () => popup.matches(":popover-open");
  const close = () => isOpen() && popup.hidePopover();
  const open = () => {
    if (!isOpen()) popup.showPopover();
  };
  const filter = (query) => {
    for (const option of $$("[role=option]", popup)) option.hidden = !option.textContent.trim().toLowerCase().includes(query.trim().toLowerCase());
    return enabledItems(popup).length > 0;
  };
  const pick = (item) => {
    input.value = item.textContent.trim();
    onPick?.(item);
    close();
    input.focus();
  };
  track(popup, () => anchor, {});
  popup.addEventListener("toggle", (event) => {
    input.setAttribute("aria-expanded", String(event.newState === "open"));
  });
  popup.addEventListener("beforetoggle", () => highlight(popup, null));
  bindList(popup, pick);
  popup.addEventListener("pointerdown", (event) => event.preventDefault());
  input.addEventListener("input", () => {
    if (filter(input.value) && input.value) open();
    else close();
    replaceAll();
  });
  if (openOnClick) {
    anchor.addEventListener("click", () => {
      filter("");
      input.focus();
      isOpen() ? close() : open();
    });
  }
  input.addEventListener("blur", close);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && !isOpen()) {
      event.preventDefault();
      if (!filter(openOnClick ? "" : input.value)) return;
      open();
      requestAnimationFrame(() => step(popup, event.key === "ArrowDown" ? "Home" : "End"));
    } else if (isOpen() && step(popup, event.key)) event.preventDefault();
    else if (event.key === "Enter" && isOpen()) {
      event.preventDefault();
      const item = $("[data-highlighted]", popup);
      if (item) pick(item);
    }
  });
}

bindFilter($("#fruit"), $("#fruit"), {});
const issue = $("#issue");
const issueClear = $("[data-slot=clear]", issue.parentElement);
const pickIssue = (item) => {
  setSelected($("#issue-list"), item);
  issueClear.hidden = !item;
};
bindFilter(issue, issue.parentElement, { openOnClick: true, onPick: pickIssue });
issueClear.addEventListener("click", (event) => {
  event.stopPropagation();
  issue.value = "";
  pickIssue(null);
  issue.focus();
});

/* ── Popover and tooltips ── */

const popover = $("#popover");
track(popover, () => $("#popover-open"), { align: "center", gap: 8 });
popover.addEventListener("toggle", (event) => event.newState === "open" && popover.focus({ preventScroll: true }));

for (const trigger of $$("[data-tooltip]")) {
  const tooltip = document.getElementById(trigger.dataset.tooltip);
  track(tooltip, () => trigger, { side: "top", align: "center", gap: 10 });
  if (tooltip.hasAttribute("data-keep-open")) {
    tooltip.showPopover();
    continue;
  }
  let timer;
  const hide = () => {
    clearTimeout(timer);
    if (tooltip.matches(":popover-open")) tooltip.hidePopover();
  };
  trigger.addEventListener("pointerenter", () => (timer = setTimeout(() => tooltip.showPopover(), 600)));
  trigger.addEventListener("pointerleave", hide);
  trigger.addEventListener("pointerdown", hide);
  trigger.addEventListener("blur", hide);
  trigger.addEventListener("focus", () => trigger.matches(":focus-visible") && !tooltip.matches(":popover-open") && tooltip.showPopover());
  trigger.addEventListener("keydown", (event) => event.key === "Escape" && hide());
}

/* ── Dialogs ── */

for (const trigger of $$("[data-dialog]")) trigger.addEventListener("click", () => document.getElementById(trigger.dataset.dialog).showModal());
for (const dialog of $$("dialog")) {
  dialog.addEventListener("click", (event) => {
    if (event.target.closest("[data-close]")) return dialog.close();
    const box = dialog.getBoundingClientRect();
    const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    if (event.target === dialog && !inside) dialog.close();
  });
}

function bindPalette(dialog) {
  const input = $("input", dialog);
  const filter = () => {
    const query = input.value.trim().toLowerCase();
    for (const option of $$("[role=option]", dialog)) option.hidden = !option.textContent.toLowerCase().includes(query);
    for (const group of $$("[data-slot=group]", dialog)) group.hidden = !$("[role=option]:not([hidden])", group);
    const items = enabledItems(dialog);
    $("[data-slot=empty]", dialog).hidden = items.length > 0;
    highlight(dialog, items[0]);
  };
  const choose = (item) => {
    dialog.close();
    if (item.dataset.href) open(item.dataset.href, "_blank", "noopener");
  };
  bindList(dialog, choose);
  input.addEventListener("input", filter);
  input.addEventListener("keydown", (event) => {
    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && step(dialog, event.key)) event.preventDefault();
    const item = $("[data-highlighted]", dialog);
    if (event.key === "Enter" && item) choose(item);
  });
  dialog.addEventListener("toggle", (event) => {
    if (event.newState !== "open") return;
    input.value = "";
    filter();
  });
}

const search = $("#search");
const searchGroups = $("[data-slot=list]", search);
const searchIcon = $(".sidebar-search svg");
for (const section of [$(".sidebar-scroll > .nav"), ...$$(".sidebar .nav-section")]) {
  const group = document.createElement("div");
  const label = document.createElement("div");
  group.dataset.slot = "group";
  group.setAttribute("role", "group");
  label.dataset.slot = "group-label";
  label.textContent = $("button", section)?.textContent.trim() ?? "Pages";
  group.setAttribute("aria-label", label.textContent);
  group.append(label);
  for (const link of $$("a", section)) {
    const option = document.createElement("div");
    option.setAttribute("role", "option");
    option.dataset.href = link.href;
    option.append(searchIcon.cloneNode(true), link.textContent.trim());
    group.append(option);
  }
  searchGroups.append(group);
}
$$("dialog[data-component=command-palette]").forEach(bindPalette);
for (const button of $$("[data-search]")) button.addEventListener("click", () => search.showModal());
addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (search.open) search.close();
    else search.showModal();
  }
});

/* ── Toasts ── */

const toasts = $("#toasts");

function layoutToasts() {
  const live = $$("[data-component=toast]:not([data-ending])", toasts).reverse();
  let offset = 0;
  live.forEach((toast, index) => {
    const height = Number(toast.dataset.height);
    toast.style.setProperty("--toast-index", index);
    toast.style.setProperty("--toast-offset", `${offset}px`);
    toast.style.setProperty("--toast-height", `${height}px`);
    toast.toggleAttribute("data-behind", index > 0);
    offset += height;
    if (index === 0) toasts.style.setProperty("--toast-front-height", `${height}px`);
    if (index === 3) dismiss(toast);
  });
}

function dismiss(toast) {
  if (toast.hasAttribute("data-ending")) return;
  toast.setAttribute("data-ending", "");
  setTimeout(() => toast.remove(), 500);
  layoutToasts();
}

$("#toast-open").addEventListener("click", () => {
  const toast = $("#toast-template").content.firstElementChild.cloneNode(true);
  let timer;
  toasts.style.setProperty("--toast-front-height", "auto");
  toasts.append(toast);
  toast.dataset.height = String(toast.offsetHeight);
  layoutToasts();
  const start = () => (timer = setTimeout(() => dismiss(toast), 5000));
  toasts.addEventListener("pointerenter", () => clearTimeout(timer));
  toasts.addEventListener("pointerleave", () => toast.isConnected && start());
  $("[data-component=icon-button]", toast).addEventListener("click", () => dismiss(toast));
  start();
});
for (const [name, on] of [["pointerenter", true], ["pointerleave", false], ["focusin", true], ["focusout", false]]) {
  toasts.addEventListener(name, () => toasts.toggleAttribute("data-expanded", on));
}

/* ── Controls ── */

for (const list of $$("[role=tablist]")) {
  const tabs = $$("[role=tab]", list);
  const select = (tab) => {
    for (const other of tabs) {
      other.setAttribute("aria-selected", String(other === tab));
      other.tabIndex = other === tab ? 0 : -1;
    }
  };
  select(tabs[0]);
  list.addEventListener("click", (event) => event.target.closest("[role=tab]") && select(event.target.closest("[role=tab]")));
  list.addEventListener("keydown", (event) => {
    const index = tabs.indexOf(document.activeElement);
    const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const tab = tabs[(next + tabs.length) % tabs.length];
    select(tab);
    tab.focus();
  });
}

const tagInput = $("[data-component=tag-input]");
const tagField = $("input", tagInput);
tagInput.addEventListener("click", (event) => {
  const remove = event.target.closest("[data-slot=tag] button");
  if (remove) remove.parentElement.remove();
  else tagField.focus();
});
tagField.addEventListener("keydown", (event) => {
  const value = tagField.value.trim();
  if ((event.key === "Enter" || event.key === ",") && value) {
    event.preventDefault();
    const tag = $("#tag-template").content.firstElementChild.cloneNode(true);
    $("span", tag).textContent = value;
    $("button", tag).setAttribute("aria-label", `Remove ${value}`);
    tagField.before(tag);
    tagField.value = "";
  } else if (event.key === "Backspace" && !tagField.value) $$("[data-slot=tag]", tagInput).at(-1)?.remove();
});

const pageInput = $("[data-component=pagination] input");
const pageButtons = $$("[data-component=pagination] button");
function setPage(page) {
  const value = clamp(Math.round(page) || 1, 1, 10);
  pageInput.value = String(value);
  pageButtons.forEach((button, index) => (button.disabled = index < 2 ? value === 1 : value === 10));
}
pageButtons.forEach((button, index) => button.addEventListener("click", () => setPage([1, pageInput.value - 1, Number(pageInput.value) + 1, 10][index])));
pageInput.addEventListener("change", () => setPage(Number(pageInput.value)));

const slider = $("[data-component=slider]");
const sliderControl = $("[data-slot=control]", slider);
const thumbs = $$("[data-slot=thumb]", slider);
const values = thumbs.map((thumb) => Number(thumb.getAttribute("aria-valuenow")));
function setSlider(index, value) {
  values[index] = clamp(Math.round(value), index ? values[0] : 0, index ? 100 : values[1]);
  const width = sliderControl.offsetWidth;
  const position = values.map((entry) => ((8 + (entry / 100) * (width - 16)) / width) * 100);
  thumbs.forEach((thumb, i) => {
    thumb.style.left = `${position[i]}%`;
    thumb.setAttribute("aria-valuenow", String(values[i]));
    $("output", thumb).textContent = String(values[i]);
  });
  const range = $("[data-slot=range]", slider);
  range.style.left = `${position[0]}%`;
  range.style.width = `${position[1] - position[0]}%`;
}
$("[data-slot=track]", slider).addEventListener("pointerdown", (event) => {
  const box = sliderControl.getBoundingClientRect();
  const valueAt = (x) => ((x - box.left - 8) / (box.width - 16)) * 100;
  const value = valueAt(event.clientX);
  const index = Math.abs(value - values[0]) < Math.abs(value - values[1]) ? 0 : 1;
  const offset = event.target.closest("[data-slot=thumb]") ? value - values[index] : 0;
  const move = (next) => setSlider(index, valueAt(next.clientX) - offset);
  event.preventDefault();
  thumbs[index].focus({ focusVisible: false });
  move(event);
  addEventListener("pointermove", move);
  addEventListener("pointerup", () => removeEventListener("pointermove", move), { once: true });
});
thumbs.forEach((thumb, index) => thumb.addEventListener("keydown", (event) => {
  const next = { ArrowRight: values[index] + 1, ArrowUp: values[index] + 1, ArrowLeft: values[index] - 1, ArrowDown: values[index] - 1, PageUp: values[index] + 10, PageDown: values[index] - 10, Home: 0, End: 100 }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  setSlider(index, next);
}));

const calendar = $("[data-component=date-picker]");
const today = new Date();
let month = new Date(today.getFullYear(), today.getMonth(), 1);
let picked = null;
const isoDay = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
function renderMonth(focus) {
  $("[data-slot=caption]", calendar).textContent = month.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const body = $("tbody", calendar);
  const day = new Date(month.getFullYear(), month.getMonth(), 1 - month.getDay());
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  const active = isoDay(focus ?? picked ?? today);
  body.replaceChildren();
  while (day <= last) {
    const row = body.insertRow();
    for (let index = 0; index < 7; index += 1) {
      const cell = row.insertCell();
      const button = document.createElement("button");
      const key = isoDay(day);
      cell.dataset.day = key;
      cell.toggleAttribute("data-outside", day.getMonth() !== month.getMonth());
      cell.toggleAttribute("data-today", key === isoDay(today));
      if (picked && key === isoDay(picked)) cell.setAttribute("aria-selected", "true");
      button.type = "button";
      button.textContent = String(day.getDate());
      button.tabIndex = key === active ? 0 : -1;
      button.setAttribute("aria-label", day.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }));
      cell.append(button);
      day.setDate(day.getDate() + 1);
    }
  }
  if (!$("button[tabindex='0']", body)) $("td:not([data-outside]) button", body).tabIndex = 0;
  if (focus) $(`[data-day="${active}"] button`, body).focus();
}
$$("nav button", calendar).forEach((button, index) => button.addEventListener("click", () => {
  month = new Date(month.getFullYear(), month.getMonth() + (index ? 1 : -1), 1);
  renderMonth();
}));
const cellDate = (cell) => new Date(`${cell.dataset.day}T00:00`);
function goTo(date) {
  month = new Date(date.getFullYear(), date.getMonth(), 1);
  renderMonth(date);
}
$("tbody", calendar).addEventListener("click", (event) => {
  const cell = event.target.closest("td");
  if (!cell) return;
  const date = cellDate(cell);
  picked = picked && isoDay(picked) === isoDay(date) ? null : date;
  goTo(date);
});
$("tbody", calendar).addEventListener("keydown", (event) => {
  const days = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
  if (!days) return;
  event.preventDefault();
  const date = cellDate(event.target.closest("td"));
  date.setDate(date.getDate() + days);
  goTo(date);
});
renderMonth();

const copyButton = $("[data-component=clipboard-text] [data-slot=copy]");
copyButton.addEventListener("click", async () => {
  await navigator.clipboard.writeText($("[data-component=clipboard-text] [data-slot=text]").textContent);
  copyButton.setAttribute("data-copied", "");
  setTimeout(() => copyButton.removeAttribute("data-copied"), 1500);
});

const secret = $("[data-component=sensitive-input]");
const secretInput = $("input", secret);
function reveal(shown) {
  if (shown) secret.dataset.state = "revealed";
  else delete secret.dataset.state;
  secretInput.type = shown ? "text" : "password";
  secretInput.tabIndex = shown ? 0 : -1;
  $("[data-slot=toggle]", secret).setAttribute("aria-label", shown ? "Hide value" : "Reveal value");
  for (const [name, value] of [["tabindex", "0"], ["role", "button"], ["aria-label", "Secret, hidden. Select to show it."]]) {
    if (shown) secret.removeAttribute(name);
    else secret.setAttribute(name, value);
  }
}
secret.addEventListener("click", (event) => {
  if (event.target.closest("[data-slot=copy]")) return navigator.clipboard.writeText(secretInput.value);
  if (event.target.closest("[data-slot=toggle]")) return reveal(secret.dataset.state !== "revealed");
  if (secret.dataset.state !== "revealed") reveal(true);
});
secret.addEventListener("keydown", (event) => {
  if (event.target !== secret || (event.key !== "Enter" && event.key !== " ")) return;
  event.preventDefault();
  reveal(true);
  secretInput.focus();
});
