const lines = [
  { id: "INV-20475", vendor: "Northwind Freight", paid: "30 Mar", due: "30 Mar", amount: 2940, reason: "Paid twice", bank: "NORTHWIND FRT 0330", note: "The bank shows a second payment for the same amount on 6 Apr, line 188." },
  { id: "INV-20485", vendor: "Juniper Cleaning Services", paid: "5 Apr", due: "2 Apr", amount: 1450, reason: "3 days late", bank: "JUNIPER CLEANING", note: "The name and amount match. The payment is 3 days after the due date." },
  { id: "INV-20491", vendor: "Harbor Paper Co.", paid: "8 Apr", due: "6 Apr", amount: 318.75, reason: "Name differs", bank: "HARBOR PPR 0408", note: "The amount matches and the date is 2 days off. Only the name differs." },
  { id: "INV-20493", vendor: "Alder Street Storage", paid: "9 Apr", due: "9 Apr", amount: 220, owed: 215, reason: "Amount differs", bank: "ALDER ST STORAGE", note: "The payment is $5.00 more than the invoice, which is at the tolerance." },
  { id: "Line 14", vendor: "CEDAR RIDGE UTIL 0331", paid: "31 Mar", amount: 612.48, reason: "No invoice", bank: "CEDAR RIDGE UTIL 0331", none: true, note: "No open invoice has this name or amount." },
  { id: "Line 188", vendor: "WIRE OUT 44193", paid: "6 Apr", amount: 2940, reason: "No invoice", bank: "WIRE OUT 44193", none: true, note: "INV-20475 has the same amount and is already paid." },
];
const $ = (id) => document.getElementById(id);
const money = (value) => value.toLocaleString("en-US", { style: "currency", currency: "USD" });
const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;
let open = [...lines];
let selected = lines[2];
let show = "all";

function visible() {
  const query = $("filter").value.trim().toLowerCase();
  return open.filter((line) => (show === "all" || (show === "none") === Boolean(line.none)) && `${line.id} ${line.vendor} ${line.reason}`.toLowerCase().includes(query));
}

function render() {
  const review = open.filter((line) => !line.none).length;
  const missing = open.length - review;
  const matched = 218 - open.length;
  $("summary").textContent = `218 bank lines checked against 231 open invoices. ${matched} matched, ${plural(review, "needs", "need")} review, and ${plural(missing, "has", "have")} no invoice.`;
  $("approve").textContent = `Approve ${matched}`;
  $("s-open").textContent = `${plural(open.length, "open line", "open lines")}, ${money(open.reduce((sum, line) => sum + line.amount, 0))}`;
  document.querySelector("[data-open-count]").textContent = String(open.length);
  $("lines").replaceChildren(...visible().map((line) => {
    const row = document.createElement("tr");
    row.tabIndex = line === selected ? 0 : -1;
    row.setAttribute("aria-selected", String(line === selected));
    row.dataset.id = line.id;
    for (const [text, name] of [[line.id, "num"], [line.vendor, ""], [line.paid, "num muted wide"], [line.reason, "muted wide"], [money(line.amount), "num end"]]) {
      const cell = row.insertCell();
      cell.className = name;
      cell.textContent = text;
    }
    return row;
  }));
  if (!selected) return;
  $("d-id").textContent = selected.id;
  $("d-reason").textContent = selected.reason;
  $("d-reason").dataset.variant = selected.none ? "danger" : "warning";
  $("d-paid").textContent = selected.paid;
  $("d-amount").textContent = money(selected.amount);
  $("d-invoice").hidden = $("d-learn").hidden = $("accept").hidden = Boolean(selected.none);
  $("d-vendor").textContent = selected.vendor;
  $("d-due").textContent = selected.due ?? "";
  $("d-owed").textContent = money(selected.owed ?? selected.amount);
  $("d-note").textContent = selected.note;
  const field = { "Name differs": "d-bank", "3 days late": "d-paid", "Amount differs": "d-amount" }[selected.reason];
  $("d-bank").textContent = selected.bank;
  if (field) {
    const mark = document.createElement("mark");
    mark.textContent = $(field).textContent;
    $(field).replaceChildren(mark);
  }
}

function select(line, focus) {
  selected = line;
  render();
  if (focus) document.querySelector("#lines [aria-selected=true]")?.focus();
}

$("lines").addEventListener("click", (event) => {
  const row = event.target.closest("tr");
  if (row) select(open.find((line) => line.id === row.dataset.id), true);
});
$("lines").addEventListener("keydown", (event) => {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  const list = visible();
  const next = list[list.indexOf(selected) + step];
  if (next) select(next, true);
});
$("filter").addEventListener("input", render);
document.querySelectorAll("[data-show]").forEach((button) => button.addEventListener("click", () => {
  show = button.dataset.show;
  document.querySelectorAll("[data-show]").forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
  render();
}));
$("accept").addEventListener("click", () => {
  const index = open.indexOf(selected);
  open = open.filter((line) => line !== selected);
  select(open[Math.min(index, open.length - 1)]);
});
$("reconnect").addEventListener("click", () => { $("signin").hidden = true; });
$("scheme").addEventListener("click", () => {
  const root = document.documentElement;
  root.dataset.colorScheme = root.dataset.colorScheme === "dark" ? "light" : "dark";
});
const tabs = [...document.querySelectorAll("[role=tab]")];
tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => tabs.forEach((other) => {
    const active = other === tab;
    other.setAttribute("aria-selected", String(active));
    other.tabIndex = active ? 0 : -1;
    $(other.getAttribute("aria-controls")).hidden = !active;
  }));
  tab.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const next = tabs[(index + 1) % tabs.length];
    next.focus();
    next.click();
  });
});
render();
