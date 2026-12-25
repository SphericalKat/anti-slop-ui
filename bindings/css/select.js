(() => {
  "use strict";

  let serial = 0;
  let openSelect = null;

  for (const select of document.querySelectorAll('select[data-component="select"]')) enhance(select);

  function enhance(select) {
    const trigger = document.createElement("button");
    const list = document.createElement("div");
    const listbox = document.createElement("div");
    const id = `anti-slop-select-${++serial}`;
    let activeIndex = 0;
    let typeahead = "";
    let typeaheadTimer;
    let generatedLabelledby = "";

    trigger.type = "button";
    trigger.id = `${id}-trigger`;
    trigger.dataset.component = "select";
    trigger.dataset.appearance = select.dataset.appearance ?? "";
    trigger.setAttribute("role", "combobox");
    trigger.setAttribute("aria-autocomplete", "none");
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", id);
    trigger.disabled = select.disabled;

    list.dataset.component = "menu";
    list.dataset.slot = "select-content";
    list.hidden = true;
    list.setAttribute("role", "presentation");

    listbox.id = id;
    listbox.dataset.slot = "select-listbox";
    listbox.setAttribute("role", "listbox");
    listbox.tabIndex = -1;
    list.append(listbox);
    select.hidden = true;
    select.after(trigger, list);

    const options = () => [...select.options];
    const currentIndex = () => Math.max(0, options().findIndex((option) => option.value === select.value));

    function syncSemantics() {
      trigger.disabled = select.disabled;
      trigger.toggleAttribute("data-disabled", select.disabled);
      const invalid = select.getAttribute("aria-invalid") === "true" || !select.validity.valid;
      trigger.toggleAttribute("data-invalid", invalid);
      trigger.dataset.appearance = select.dataset.appearance ?? "";

      for (const name of ["aria-label", "aria-describedby", "aria-errormessage", "aria-required"]) {
        const value = select.getAttribute(name);
        if (value === null) trigger.removeAttribute(name);
        else trigger.setAttribute(name, value);
      }
      const labelledby = select.getAttribute("aria-labelledby") ?? generatedLabelledby;
      if (labelledby) trigger.setAttribute("aria-labelledby", labelledby);
      else trigger.removeAttribute("aria-labelledby");
      if (select.required && !trigger.hasAttribute("aria-required")) trigger.setAttribute("aria-required", "true");
      if (!trigger.hasAttribute("aria-label") && !trigger.hasAttribute("aria-labelledby")) {
        const label = select.labels?.[0]?.textContent?.trim();
        if (label) trigger.setAttribute("aria-label", label);
      }
      if (invalid) trigger.setAttribute("aria-invalid", "true");
      else trigger.removeAttribute("aria-invalid");
    }

    const labels = [...(select.labels ?? [])];
    if (labels.length) {
      const labelIds = labels.map((label, index) => {
        if (!label.id) label.id = `${id}-label-${index + 1}`;
        if (label.htmlFor === select.id) label.htmlFor = trigger.id;
        return label.id;
      });
      if (!select.getAttribute("aria-labelledby")) trigger.setAttribute("aria-labelledby", labelIds.join(" "));
      if (!select.getAttribute("aria-labelledby")) generatedLabelledby = labelIds.join(" ");
    }

    function render() {
      syncSemantics();
      trigger.innerHTML = `<span data-slot="select-value"><span data-slot="select-value-text"></span></span><span data-slot="select-chevron" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M11 9.5L8 6.5L5 9.5" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
      const value = trigger.querySelector("[data-slot=select-value-text]");
      if (value) value.textContent = select.selectedOptions[0]?.textContent ?? "";
      listbox.innerHTML = "";
      for (const option of options()) {
        const index = options().indexOf(option);
        const item = document.createElement("div");
        item.id = `${id}-option-${index}`;
        item.dataset.component = "menu-item";
        item.toggleAttribute("data-selected", option.selected);
        item.toggleAttribute("data-disabled", option.disabled);
        item.setAttribute("role", "option");
        item.setAttribute("aria-selected", String(option.selected));
        if (option.disabled) item.setAttribute("aria-disabled", "true");
        const content = document.createElement("div");
        content.dataset.slot = "menu-item-content";
        content.textContent = option.textContent ?? "";
        item.append(content);
        const indicator = document.createElement("span");
        indicator.dataset.slot = "menu-item-indicator";
        indicator.toggleAttribute("data-checked", option.selected);
        indicator.setAttribute("aria-hidden", "true");
        indicator.innerHTML = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.53564 8.17857L6.39279 11.75L12.4642 4.25"/></svg>';
        item.append(indicator);
        item.addEventListener("mousedown", (event) => event.preventDefault());
        item.addEventListener("pointermove", () => {
          if (!option.disabled) setActive(index);
        });
        item.addEventListener("click", () => choose(index));
        listbox.append(item);
      }
      if (!list.hidden) setActive(activeIndex);
    }

    function open() {
      if (select.disabled) return;
      openSelect?.();
      resetTypeahead();
      render();
      list.hidden = false;
      activeIndex = selectableIndex(currentIndex(), 1);
      trigger.dataset.expanded = "";
      trigger.setAttribute("aria-expanded", "true");
      openSelect = close;
      position();
      setActive(activeIndex);
    }

    function close(focus = false) {
      resetTypeahead();
      list.hidden = true;
      delete trigger.dataset.expanded;
      trigger.setAttribute("aria-expanded", "false");
      trigger.removeAttribute("aria-activedescendant");
      if (openSelect === close) openSelect = null;
      if (focus) trigger.focus();
    }

    function position() {
      list.style.position = "fixed";
      const rect = trigger.getBoundingClientRect();
      list.style.minWidth = `${rect.width}px`;
      list.style.left = "0";
      list.style.left = `${Math.max(4, Math.min(rect.left, innerWidth - list.getBoundingClientRect().width - 4))}px`;
      list.style.maxHeight = "";
      list.style.top = `${Math.min(innerHeight - 4, rect.bottom + 4)}px`;
      const height = list.getBoundingClientRect().height;
      const below = innerHeight - rect.bottom - 4;
      const above = rect.top - 4;
      const available = Math.max(0, Math.max(below, above));
      if (height > below && above > below) list.style.top = `${Math.max(4, rect.top - Math.min(height, above) - 4)}px`;
      list.style.maxHeight = `${available}px`;
    }

    function setActive(index) {
      const item = listbox.children[index];
      if (!item || item.getAttribute("aria-disabled") === "true") return;
      activeIndex = index;
      trigger.setAttribute("aria-activedescendant", item.id);
      for (const child of listbox.children) child.removeAttribute("data-highlighted");
      item.setAttribute("data-highlighted", "");
      item.scrollIntoView({ block: "nearest" });
    }

    function selectableIndex(index, direction) {
      const all = options();
      if (!all.length) return 0;
      const step = direction || 1;
      let next = Math.min(Math.max(index, 0), all.length - 1);
      while (all[next]?.disabled) {
        next = (next + step + all.length) % all.length;
        if (next === index) break;
      }
      return next;
    }

    function resetTypeahead() {
      typeahead = "";
      clearTimeout(typeaheadTimer);
    }

    function nextIndex(index, direction) {
      const all = options();
      let next = index;
      do {
        next = (next + direction + all.length) % all.length;
      } while (all[next]?.disabled && next !== index);
      return next;
    }

    function choose(index) {
      const option = options()[index];
      if (!option || option.disabled) return;
      select.selectedIndex = index;
      select.dispatchEvent(new Event("change", { bubbles: true }));
      render();
      close(true);
    }

    trigger.addEventListener("click", (event) => {
      event.stopPropagation();
      list.hidden ? open() : close();
    });
    trigger.addEventListener("keydown", (event) => {
      const index = list.hidden ? currentIndex() : activeIndex;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (list.hidden) open();
        setActive(nextIndex(index, event.key === "ArrowDown" ? 1 : -1));
      } else if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        if (list.hidden) open();
        const target = event.key === "Home" ? 0 : options().length - 1;
        setActive(selectableIndex(target, event.key === "Home" ? 1 : -1));
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (list.hidden) open();
        else choose(activeIndex);
      } else if (event.key === "Escape") {
        if (!list.hidden) {
          event.preventDefault();
          close(true);
        }
      } else if (event.key.length === 1 && /\S/.test(event.key)) {
        typeahead += event.key.toLowerCase();
        clearTimeout(typeaheadTimer);
        typeaheadTimer = setTimeout(() => (typeahead = ""), 500);
        const match = options().findIndex((option) => !option.disabled && option.textContent?.trim().toLowerCase().startsWith(typeahead));
        if (match >= 0) choose(match);
      }
    });
    select.addEventListener("change", render);
    select.addEventListener("invalid", () => {
      syncSemantics();
      trigger.focus();
    }, true);
    select.form?.addEventListener("reset", () => queueMicrotask(render));
    const observer = new MutationObserver(() => render());
    observer.observe(select, { attributes: true, attributeFilter: ["aria-label", "aria-labelledby", "aria-describedby", "aria-errormessage", "aria-required", "aria-invalid", "disabled", "required", "data-appearance"] });
    trigger.addEventListener("blur", (event) => {
      if (!list.contains(event.relatedTarget)) close();
    });
    document.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest("[data-component='select']")) return;
      if (!trigger.contains(event.target) && !list.contains(event.target)) close();
    });
    document.addEventListener("focusin", (event) => {
      if (!list.hidden && !trigger.contains(event.target) && !list.contains(event.target)) close();
    });
    addEventListener("resize", () => {
      if (!list.hidden) position();
    });
    addEventListener("scroll", () => {
      if (!list.hidden) position();
    }, true);
    visualViewport?.addEventListener("resize", () => {
      if (!list.hidden) position();
    });
    render();
  }
})();
