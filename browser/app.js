// Garden of Wisdom quote browser. No framework, no backend: fetches
// ../quotes.csv and ../sources.csv over the local static server and does
// everything client-side.

function parseCSV(text) {
  if (!text || !text.trim()) return [];
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else { inQuotes = false; }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += c;
    }
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  const header = rows.shift();
  if (!header || (header.length === 1 && header[0] === "")) return [];
  return rows
    .filter((r) => r.length === header.length && r.some((v) => v !== ""))
    .map((r) => Object.fromEntries(header.map((h, idx) => [h, r[idx]])));
}

// Single source of truth for the "nothing matched" message: card view and table view both
// render it, so the two views cannot drift into disagreeing about an empty result.
const EMPTY_STATE_MESSAGE = "No matching quotes. Adjust the filters or search.";

const state = {
  quotes: [],
  sources: {},
  search: "",
  filters: { tradition: "", author: "", source: "", tag: "", item_type: "", verification_status: "" },
  issuesOnly: false,
  sortField: "id",
  sortDir: "asc",
  view: "cards",
};

function detectIssues(q) {
  const issues = [];
  if (q.has_unresolved_glyph === "true") issues.push("unresolved glyph");
  if (!q.source_id) issues.push("unresolved source link");
  if (q.item_type === "unknown") issues.push("item type unknown");
  if (q.verification_status !== "verified") issues.push("unverified");
  return issues;
}

function populateSelect(id, values) {
  const el = document.getElementById(id);
  const current = el.value;
  el.innerHTML = '<option value="">All</option>';
  [...values].sort((a, b) => a.localeCompare(b)).forEach((v) => {
    const opt = document.createElement("option");
    opt.value = v;
    opt.textContent = v;
    el.appendChild(opt);
  });
  el.value = current;
}

function populateFilterOptions() {
  populateSelect("filter-tradition", new Set(state.quotes.map((q) => q.tradition)));
  populateSelect("filter-author", new Set(state.quotes.map((q) => q.author)));
  populateSelect("filter-source", new Set(state.quotes.map((q) => q.source_ref)));
  populateSelect("filter-item-type", new Set(state.quotes.map((q) => q.item_type)));
  populateSelect("filter-verification", new Set(state.quotes.map((q) => q.verification_status)));
  const allTags = new Set();
  state.quotes.forEach((q) => (q.tags || "").split(",").forEach((t) => t.trim() && allTags.add(t.trim())));
  populateSelect("filter-tag", allTags);
}

function matchesSearch(q, term) {
  if (!term) return true;
  const haystack = `${q.quote_text} ${q.author} ${q.source_ref} ${q.tags}`.toLowerCase();
  return haystack.includes(term.toLowerCase());
}

function applyFilters() {
  let rows = state.quotes.filter((q) => matchesSearch(q, state.search));
  const f = state.filters;
  if (f.tradition) rows = rows.filter((q) => q.tradition === f.tradition);
  if (f.author) rows = rows.filter((q) => q.author === f.author);
  if (f.source) rows = rows.filter((q) => q.source_ref === f.source);
  if (f.item_type) rows = rows.filter((q) => q.item_type === f.item_type);
  if (f.verification_status) rows = rows.filter((q) => q.verification_status === f.verification_status);
  if (f.tag) rows = rows.filter((q) => (q.tags || "").split(",").map((t) => t.trim()).includes(f.tag));
  if (state.issuesOnly) rows = rows.filter((q) => detectIssues(q).length > 0);

  const dir = state.sortDir === "asc" ? 1 : -1;
  rows.sort((a, b) => {
    let av, bv;
    if (state.sortField === "length") {
      av = a.quote_text.length;
      bv = b.quote_text.length;
    } else if (state.sortField === "id") {
      av = parseInt(a.id, 10);
      bv = parseInt(b.id, 10);
    } else {
      av = (a[state.sortField] || "").toLowerCase();
      bv = (b[state.sortField] || "").toLowerCase();
    }
    if (av < bv) return -1 * dir;
    if (av > bv) return 1 * dir;
    return 0;
  });
  return rows;
}

function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => (el.hidden = true), 1500);
}

function copyText(text) {
  navigator.clipboard.writeText(text).then(() => toast("Copied")).catch(() => toast("Copy failed"));
}

// Mark the currently active sort column header with an arrow indicator and aria-sort.
function updateSortIndicators() {
  document.querySelectorAll("#quote-table th").forEach((th) => {
    th.classList.remove("sorted-asc", "sorted-desc");
    if (th.dataset.sort === state.sortField) {
      th.classList.add(state.sortDir === "asc" ? "sorted-asc" : "sorted-desc");
      th.setAttribute("aria-sort", state.sortDir === "asc" ? "ascending" : "descending");
    } else {
      th.removeAttribute("aria-sort");
    }
  });
}

// Sort by the given field, mirroring the choice to the dropdown + direction button.
function sortByField(field) {
  if (state.sortField === field) {
    state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
  } else {
    state.sortField = field;
    state.sortDir = "asc";
  }
  const dropdown = document.getElementById("sort-field");
  if (dropdown.value !== field) dropdown.value = field;
  const dirBtn = document.getElementById("sort-dir");
  dirBtn.dataset.dir = state.sortDir;
  dirBtn.textContent = state.sortDir === "asc" ? "↑ Ascending" : "↓ Descending";
  render();
}

// Build a small action button with the given label and click handler.
function actionButton(label, onClick) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "table-action";
  b.textContent = label;
  b.addEventListener("click", onClick);
  return b;
}

// Render a quote as a table row. Reuses the same issues/copy primitives as cards.
function renderTableRows(rows) {
  const tbody = document.querySelector("#quote-table tbody");
  tbody.innerHTML = "";
  if (rows.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 10;
    td.className = "empty-state";
    td.textContent = EMPTY_STATE_MESSAGE;
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }
  const frag = document.createDocumentFragment();
  rows.forEach((q) => {
    const tr = document.createElement("tr");
    tr.dataset.id = q.id;

    const idCell = document.createElement("td");
    idCell.className = "td-id";
    idCell.textContent = `#${q.id}`;
    tr.appendChild(idCell);

    tr.appendChild(textCell(q.tradition, "tradition"));
    tr.appendChild(textCell(q.author, "author"));
    tr.appendChild(textCell(q.source_ref, "source"));

    const tagsCell = document.createElement("td");
    tagsCell.className = "td-tags";
    tagsCell.textContent = q.tags;
    tr.appendChild(tagsCell);

    tr.appendChild(textCell(q.item_type, "type"));

    const verifCell = document.createElement("td");
    verifCell.className = "td-verif";
    const verifPill = document.createElement("span");
    verifPill.className = q.verification_status === "verified" ? "verif verified" : "verif unverified";
    verifPill.textContent = q.verification_status;
    verifCell.appendChild(verifPill);
    tr.appendChild(verifCell);

    const lenCell = document.createElement("td");
    lenCell.className = "td-len";
    lenCell.textContent = String(q.quote_text.length);
    tr.appendChild(lenCell);

    const quoteCell = document.createElement("td");
    quoteCell.className = "td-quote";
    const issues = detectIssues(q);
    if (issues.length) {
      const badges = document.createElement("span");
      badges.className = "inline-badges";
      issues.forEach((issue) => {
        const b = document.createElement("span");
        b.className = "badge issue";
        b.textContent = issue;
        badges.appendChild(b);
      });
      quoteCell.appendChild(badges);
    }
    const block = document.createElement("blockquote");
    block.className = "quote-text";
    block.textContent = q.quote_text;
    quoteCell.appendChild(block);
    tr.appendChild(quoteCell);

    const actionCell = document.createElement("td");
    actionCell.className = "td-actions";
    actionCell.appendChild(actionButton("Copy", () => copyText(q.quote_text)));
    actionCell.appendChild(actionButton("+Attr", () =>
      copyText(`"${q.quote_text}" — ${q.author}, ${q.source_ref}`)
    ));
    actionCell.appendChild(actionButton("JSON", () => copyText(JSON.stringify(q, null, 2))));
    tr.appendChild(actionCell);

    frag.appendChild(tr);
  });
  tbody.appendChild(frag);
}

// Create a plain data cell, falling back to "—" for empty values.
function textCell(value, className) {
  const td = document.createElement("td");
  if (className) td.className = `td-${className}`;
  td.textContent = value || "—";
  return td;
}

function render() {
  const rows = applyFilters();
  document.getElementById("total-count").textContent = state.quotes.length;
  document.getElementById("filtered-count").textContent = rows.length;

  const table = document.getElementById("quote-table");
  const container = document.getElementById("results");
  // #table-wrap carries the border/scroll container, so it has to be hidden with the table —
  // otherwise it collapses to a 2px empty bordered box under the cards.
  const tableWrap = document.getElementById("table-wrap");
  if (state.view === "table") {
    container.style.display = "none";
    tableWrap.hidden = false;
    table.hidden = false;
    renderTableRows(rows);
    updateSortIndicators();
    return;
  }
  table.hidden = true;
  tableWrap.hidden = true;
  container.style.display = "";

  const template = document.getElementById("card-template");
  container.innerHTML = "";
  const frag = document.createDocumentFragment();

  // An empty result has to explain itself in card view too, with the same message table view
  // uses — otherwise the page is just a blank area under a header reading "0 shown".
  if (rows.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = EMPTY_STATE_MESSAGE;
    container.appendChild(empty);
    return;
  }

  rows.forEach((q) => {
    const node = template.content.cloneNode(true);
    const card = node.querySelector(".card");
    card.dataset.id = q.id;

    const issues = detectIssues(q);
    const badgeWrap = node.querySelector(".card-badges");
    const idBadge = document.createElement("span");
    idBadge.className = "badge";
    idBadge.textContent = `#${q.id}`;
    badgeWrap.appendChild(idBadge);
    issues.forEach((issue) => {
      const b = document.createElement("span");
      b.className = "badge issue";
      b.textContent = issue;
      badgeWrap.appendChild(b);
    });

    node.querySelector(".quote-text").textContent = q.quote_text;
    node.querySelector(".author").textContent = q.author;
    node.querySelector(".source-ref").textContent = q.source_ref;
    node.querySelector(".tradition-pill").textContent = q.tradition;
    node.querySelector(".tags").textContent = q.tags;

    const dl = node.querySelector(".provenance dl");
    const source = state.sources[q.source_id];
    const entries = [
      ["item_type", q.item_type],
      ["verification_status", q.verification_status],
      ["source_url", q.source_url || ""],
      ["source_id", q.source_id || "(unresolved)"],
      ["source manifest", source ? source.source_title : "(none linked)"],
      ["manifest notes", source ? source.notes : ""],
    ];
    entries.forEach(([k, v]) => {
      const dt = document.createElement("dt");
      dt.textContent = k;
      const dd = document.createElement("dd");
      if (k === "source_url" && /^https?:\/\//i.test(v)) {
        const a = document.createElement("a");
        a.href = v;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = v;
        dd.appendChild(a);
      } else {
        dd.textContent = v || "—";
      }
      dl.appendChild(dt);
      dl.appendChild(dd);
    });

    node.querySelector(".copy-quote").addEventListener("click", () => copyText(q.quote_text));
    node.querySelector(".copy-attributed").addEventListener("click", () =>
      copyText(`"${q.quote_text}" — ${q.author}, ${q.source_ref}`)
    );
    node.querySelector(".copy-json").addEventListener("click", () => copyText(JSON.stringify(q, null, 2)));

    frag.appendChild(node);
  });
  container.appendChild(frag);
}

function wireControls() {
  document.getElementById("search").addEventListener("input", (e) => {
    state.search = e.target.value;
    render();
  });
  document.getElementById("filter-tradition").addEventListener("change", (e) => {
    state.filters.tradition = e.target.value;
    render();
  });
  document.getElementById("filter-author").addEventListener("change", (e) => {
    state.filters.author = e.target.value;
    render();
  });
  document.getElementById("filter-source").addEventListener("change", (e) => {
    state.filters.source = e.target.value;
    render();
  });
  document.getElementById("filter-tag").addEventListener("change", (e) => {
    state.filters.tag = e.target.value;
    render();
  });
  document.getElementById("filter-item-type").addEventListener("change", (e) => {
    state.filters.item_type = e.target.value;
    render();
  });
  document.getElementById("filter-verification").addEventListener("change", (e) => {
    state.filters.verification_status = e.target.value;
    render();
  });
  document.getElementById("filter-issues-only").addEventListener("change", (e) => {
    state.issuesOnly = e.target.checked;
    render();
  });
  document.getElementById("sort-field").addEventListener("change", (e) => {
    state.sortField = e.target.value;
    render();
  });
  document.getElementById("sort-dir").addEventListener("click", (e) => {
    state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
    e.currentTarget.dataset.dir = state.sortDir;
    e.currentTarget.textContent = state.sortDir === "asc" ? "↑ Ascending" : "↓ Descending";
    render();
  });
  document.getElementById("view-mode").addEventListener("change", (e) => {
    state.view = e.target.value;
    render();
  });
  document.querySelectorAll("#quote-table th[data-sort]").forEach((th) => {
    th.tabIndex = 0;
    th.setAttribute("role", "button");
    th.addEventListener("click", () => sortByField(th.dataset.sort));
    th.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        sortByField(th.dataset.sort);
      }
    });
  });
}

async function fetchTextChecked(url) {
  const r = await fetch(url);
  if (!r.ok) {
    throw new Error(`HTTP ${r.status} fetching ${url}`);
  }
  return r.text();
}

async function main() {
  const [quotesText, sourcesText] = await Promise.all([
    fetchTextChecked("../quotes.csv"),
    fetchTextChecked("../sources.csv"),
  ]);
  state.quotes = parseCSV(quotesText);
  const sourceRows = parseCSV(sourcesText);
  state.sources = Object.fromEntries(sourceRows.map((s) => [s.source_id, s]));

  populateFilterOptions();
  wireControls();
  render();
}

main().catch((err) => {
  document.getElementById("table-wrap").hidden = true;
  document.getElementById("quote-table").hidden = true;
  document.getElementById("results").textContent = `Failed to load data: ${err}`;
  console.error(err);
});
