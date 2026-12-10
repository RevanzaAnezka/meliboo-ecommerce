/* =========================================================
   MELIBOO — Catalogue: search, filters, sort
   Filter state is kept in the URL so results can be shared
   and the back button works.
   ========================================================= */

const state = {
  q: "",
  category: [],
  size: [],
  gender: [],
  color: [],
  min: "",
  max: "",
  available: false,
  sale: false,
  sort: "newest"
};

const $ = id => document.getElementById(id);
let allProducts = [];

/* ---------- URL <-> state ---------- */
function readURL() {
  const p = new URLSearchParams(location.search);
  state.q = p.get("q") || "";
  ["category", "size", "gender", "color"].forEach(k => { state[k] = p.get(k) ? p.get(k).split(",") : []; });
  state.min = p.get("min") || "";
  state.max = p.get("max") || "";
  state.available = p.get("available") === "1";
  state.sale = p.get("sale") === "1";
  state.sort = p.get("sort") || "newest";
}
function writeURL() {
  const p = new URLSearchParams();
  if (state.q) p.set("q", state.q);
  ["category", "size", "gender", "color"].forEach(k => { if (state[k].length) p.set(k, state[k].join(",")); });
  if (state.min) p.set("min", state.min);
  if (state.max) p.set("max", state.max);
  if (state.available) p.set("available", "1");
  if (state.sale) p.set("sale", "1");
  if (state.sort !== "newest") p.set("sort", state.sort);
  const qs = p.toString();
  history.replaceState(null, "", qs ? `?${qs}` : location.pathname);
}

/* ---------- Filtering ---------- */
function searchText(p) {
  return [
    p.name,
    LABELS.category[p.category], LABELS.gender[p.gender],
    ...(p.colors || []).map(c => LABELS.color[c]),
    p.description
  ].join(" ").toLowerCase();
}

function filtered() {
  const words = state.q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const min = Number(state.min) || 0;
  const max = Number(state.max) || Infinity;
  let list = allProducts.filter(p => {
    const price = Products.minPrice(p);
    if (words.length) { const text = searchText(p); if (!words.every(w => text.includes(w))) return false; }
    if (state.category.length && !state.category.includes(p.category)) return false;
    if (state.size.length && !state.size.some(s => p.sizes.includes(s))) return false;
    if (state.gender.length && !state.gender.includes(p.gender)) return false;
    if (state.color.length && !state.color.some(c => (p.colors || []).includes(c))) return false;
    if (price < min || price > max) return false;
    if (state.available && p.status === "sold") return false;
    if (state.sale && p.status !== "sale") return false;
    return true;
  });
  const by = {
    newest: (a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")),
    priceAsc: (a, b) => Products.minPrice(a) - Products.minPrice(b),
    priceDesc: (a, b) => Products.minPrice(b) - Products.minPrice(a),
    name: (a, b) => a.name.localeCompare(b.name)
  };
  list.sort(by[state.sort] || by.newest);
  // Sold-out items always go last so available items are seen first
  list.sort((a, b) => (a.status === "sold") - (b.status === "sold"));
  return list;
}

/* ---------- Rendering ---------- */
function checkPill(name, value, label, extra = "") {
  const checked = state[name].includes(value) ? "checked" : "";
  return `<label class="check-pill"><input type="checkbox" name="${name}" value="${value}" ${checked}><span>${extra}${label}</span></label>`;
}

function renderFilters() {
  const usedColors = [...new Set(allProducts.flatMap(p => p.colors || []))];
  $("filters-body").innerHTML = `
    <fieldset class="filter-group">
      <legend>Usia / ukuran</legend>
      <div class="filter-options">${SIZES.map(s => checkPill("size", s, sizeLabel(s))).join("")}</div>
    </fieldset>
    <fieldset class="filter-group">
      <legend>Kategori</legend>
      <div class="filter-options">${CATEGORIES.map(c => checkPill("category", c.id, LABELS.category[c.id], `<i class="bx ${c.icon}" aria-hidden="true"></i>`)).join("")}</div>
    </fieldset>
    <fieldset class="filter-group">
      <legend>Gender</legend>
      <div class="filter-options">${["girl", "boy", "unisex"].map(g => checkPill("gender", g, LABELS.gender[g])).join("")}</div>
    </fieldset>
    <fieldset class="filter-group">
      <legend>Warna</legend>
      <div class="filter-options">${usedColors.map(c => checkPill("color", c, LABELS.color[c], `<span class="swatch" style="background:${COLORS[c] || "#ccc"}"></span>`)).join("")}</div>
    </fieldset>
    <fieldset class="filter-group">
      <legend>Harga</legend>
      <div class="price-inputs">
        <div class="field" style="margin:0"><label for="f-min" class="small">Min (Rp)</label><input type="number" id="f-min" inputmode="numeric" min="0" step="1000" value="${state.min}" placeholder="0"></div>
        <div class="field" style="margin:0"><label for="f-max" class="small">Maks (Rp)</label><input type="number" id="f-max" inputmode="numeric" min="0" step="1000" value="${state.max}" placeholder="100000"></div>
      </div>
    </fieldset>
    <div class="filter-group" style="border:0">
      <label class="switch-row"><input type="checkbox" id="f-available" ${state.available ? "checked" : ""}> Hanya yang tersedia</label>
      <label class="switch-row"><input type="checkbox" id="f-sale" ${state.sale ? "checked" : ""}> Hanya yang diskon</label>
    </div>`;

  $("sort").innerHTML = ["newest", "priceAsc", "priceDesc", "name"]
    .map(s => `<option value="${s}" ${state.sort === s ? "selected" : ""}>${LABELS.sort[s]}</option>`).join("");
}

function renderQuickCats() {
  const all = !state.category.length;
  $("quick-cats").innerHTML =
    `<button type="button" class="pill" data-cat="" aria-pressed="${all}">Semua</button>` +
    CATEGORIES.map(c => `<button type="button" class="pill" data-cat="${c.id}" aria-pressed="${state.category.length === 1 && state.category[0] === c.id}">
      <i class="bx ${c.icon}" aria-hidden="true"></i>${LABELS.category[c.id]}</button>`).join("");
}

function renderActive() {
  const chips = [];
  const add = (label, remove) => chips.push({ label, remove });
  if (state.q) add(`"${state.q}"`, () => { state.q = ""; $("search").value = ""; });
  state.size.forEach(s => add(`${s} th`, () => state.size = state.size.filter(x => x !== s)));
  state.category.forEach(c => add(LABELS.category[c], () => state.category = state.category.filter(x => x !== c)));
  state.gender.forEach(g => add(LABELS.gender[g], () => state.gender = state.gender.filter(x => x !== g)));
  state.color.forEach(c => add(LABELS.color[c], () => state.color = state.color.filter(x => x !== c)));
  if (state.min) add(`≥ ${formatRupiah(state.min)}`, () => state.min = "");
  if (state.max) add(`≤ ${formatRupiah(state.max)}`, () => state.max = "");
  if (state.available) add("Hanya yang tersedia", () => state.available = false);
  if (state.sale) add("Hanya yang diskon", () => state.sale = false);

  const box = $("active-filters");
  box.innerHTML = chips.map((c, i) => `<button type="button" class="pill" data-chip="${i}">${escapeHTML(c.label)} <i class="bx bx-x" aria-hidden="true"></i></button>`).join("");
  box.querySelectorAll("[data-chip]").forEach(b => b.addEventListener("click", () => {
    chips[b.dataset.chip].remove();
    update(true);
  }));
}

function renderResults() {
  const list = filtered();
  $("results-count").textContent = `${list.length} produk`;
  $("apply-filters").textContent = `Tampilkan hasil (${list.length})`;
  $("product-grid").innerHTML = list.length
    ? list.map(productCard).join("")
    : emptyState("bx-search-alt", "Produk tidak ditemukan", "Coba kata kunci lain atau reset filter.",
        `<button type="button" class="btn btn-primary" onclick="resetAll()"><i class="bx bx-reset" aria-hidden="true"></i> Reset filter</button>`);
  $("search-clear").hidden = !state.q;
}

function update(rerenderFilters = false) {
  writeURL();
  if (rerenderFilters) renderFilters();
  renderQuickCats();
  renderActive();
  renderResults();
}

function resetAll() {
  Object.assign(state, { q: "", category: [], size: [], gender: [], color: [], min: "", max: "", available: false, sale: false });
  $("search").value = "";
  update(true);
}

/* ---------- Events ---------- */
function bindEvents() {
  let timer;
  $("search").addEventListener("input", e => {
    clearTimeout(timer);
    timer = setTimeout(() => { state.q = e.target.value.trim(); update(); }, 200);
  });
  $("search-clear").addEventListener("click", () => { $("search").value = ""; state.q = ""; update(); $("search").focus(); });
  $("sort").addEventListener("change", e => { state.sort = e.target.value; update(); });

  $("quick-cats").addEventListener("click", e => {
    const b = e.target.closest("[data-cat]");
    if (!b) return;
    state.category = b.dataset.cat ? [b.dataset.cat] : [];
    update(true);
  });

  $("filters-body").addEventListener("change", e => {
    const el = e.target;
    if (["size", "category", "gender", "color"].includes(el.name)) {
      state[el.name] = [...$("filters-body").querySelectorAll(`input[name="${el.name}"]:checked`)].map(i => i.value);
    } else if (el.id === "f-min") state.min = el.value;
    else if (el.id === "f-max") state.max = el.value;
    else if (el.id === "f-available") state.available = el.checked;
    else if (el.id === "f-sale") state.sale = el.checked;
    update();
  });

  const drawer = $("filters");
  const open = () => { drawer.classList.add("open"); document.body.classList.add("no-scroll"); $("close-filters").focus(); };
  const close = () => { drawer.classList.remove("open"); document.body.classList.remove("no-scroll"); $("open-filters").focus(); };
  $("open-filters").addEventListener("click", open);
  $("close-filters").addEventListener("click", close);
  $("apply-filters").addEventListener("click", close);
  $("reset-filters").addEventListener("click", resetAll);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && drawer.classList.contains("open")) close(); });
}

/* ---------- Init ---------- */
function initCatalog() {
  try {
    allProducts = Products.all();
  } catch (e) {
    console.error(e);
    errorState($("product-grid"));
    return;
  }
  readURL();
  $("search").value = state.q;
  renderFilters();
  update();
  bindEvents();
  if (location.hash === "#search") $("search").focus();
}

initCatalog();
