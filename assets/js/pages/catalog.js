/* Catalogue: search, filters and sorting. The filter state lives in the URL so results can be shared. */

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

let allProducts = [];

/* URL <-> state */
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

/* Filtering */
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

/* Rendering */
function checkPill(name, value, label, extra = "") {
  const checked = state[name].includes(value) ? "checked" : "";
  return `<label class="check-pill"><input type="checkbox" name="${name}" value="${value}" ${checked}><span>${extra}${label}</span></label>`;
}

function renderFilters() {
  const usedColors = [...new Set(allProducts.flatMap(p => p.colors || []))];
  $("#filters-body").html(`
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
        <div class="field field-tight"><label for="f-min" class="small">Min (Rp)</label><input type="number" id="f-min" inputmode="numeric" min="0" step="1000" value="${state.min}" placeholder="0"></div>
        <div class="field field-tight"><label for="f-max" class="small">Maks (Rp)</label><input type="number" id="f-max" inputmode="numeric" min="0" step="1000" value="${state.max}" placeholder="100000"></div>
      </div>
    </fieldset>
    <div class="filter-group filter-group-plain">
      <label class="switch-row"><input type="checkbox" id="f-available" ${state.available ? "checked" : ""}> Hanya yang tersedia</label>
      <label class="switch-row"><input type="checkbox" id="f-sale" ${state.sale ? "checked" : ""}> Hanya yang diskon</label>
    </div>`);

  $("#sort").html(["newest", "priceAsc", "priceDesc", "name"]
    .map(s => `<option value="${s}" ${state.sort === s ? "selected" : ""}>${LABELS.sort[s]}</option>`).join(""));
}

function renderQuickCats() {
  const all = !state.category.length;
  $("#quick-cats").html(
    `<button type="button" class="pill" data-cat="" aria-pressed="${all}">Semua</button>` +
    CATEGORIES.map(c => `<button type="button" class="pill" data-cat="${c.id}" aria-pressed="${state.category.length === 1 && state.category[0] === c.id}">
      <i class="bx ${c.icon}" aria-hidden="true"></i>${LABELS.category[c.id]}</button>`).join(""));
}

function renderActive() {
  const chips = [];
  const add = (label, remove) => chips.push({ label, remove });
  if (state.q) add(`"${state.q}"`, () => { state.q = ""; $("#search").val(""); });
  state.size.forEach(s => add(`${s} th`, () => state.size = state.size.filter(x => x !== s)));
  state.category.forEach(c => add(LABELS.category[c], () => state.category = state.category.filter(x => x !== c)));
  state.gender.forEach(g => add(LABELS.gender[g], () => state.gender = state.gender.filter(x => x !== g)));
  state.color.forEach(c => add(LABELS.color[c], () => state.color = state.color.filter(x => x !== c)));
  if (state.min) add(`≥ ${formatRupiah(state.min)}`, () => state.min = "");
  if (state.max) add(`≤ ${formatRupiah(state.max)}`, () => state.max = "");
  if (state.available) add("Hanya yang tersedia", () => state.available = false);
  if (state.sale) add("Hanya yang diskon", () => state.sale = false);

  $("#active-filters")
    .html(chips.map((c, i) => `<button type="button" class="pill" data-chip="${i}">${escapeHTML(c.label)} <i class="bx bx-x" aria-hidden="true"></i></button>`).join(""))
    .find("[data-chip]").on("click", function () {
      chips[$(this).attr("data-chip")].remove();
      update(true);
    });
}

function renderResults() {
  const list = filtered();
  $("#results-count").text(`${list.length} produk`);
  $("#apply-filters").text(`Tampilkan hasil (${list.length})`);
  $("#product-grid").html(list.length
    ? list.map(productCard).join("")
    : emptyState("bx-search-alt", "Produk tidak ditemukan", "Coba kata kunci lain atau reset filter.",
        `<button type="button" class="btn btn-primary" data-reset-filters><i class="bx bx-reset" aria-hidden="true"></i> Reset filter</button>`));
  $("#search-clear").prop("hidden", !state.q);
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
  $("#search").val("");
  update(true);
}

/* Events */
function bindEvents() {
  let timer;
  $("#search-form").on("submit", e => e.preventDefault());
  $("#search").on("input", function () {
    clearTimeout(timer);
    const value = $(this).val().trim();
    timer = setTimeout(() => { state.q = value; update(); }, 200);
  });
  $("#search-clear").on("click", () => { $("#search").val(""); state.q = ""; update(); $("#search").trigger("focus"); });
  $("#sort").on("change", function () { state.sort = $(this).val(); update(); });

  $("#quick-cats").on("click", "[data-cat]", function () {
    const cat = $(this).attr("data-cat");
    state.category = cat ? [cat] : [];
    update(true);
  });

  $("#filters-body").on("change", "input", function () {
    const el = this;
    if (["size", "category", "gender", "color"].includes(el.name)) {
      state[el.name] = $("#filters-body").find(`input[name="${el.name}"]:checked`).map((_, input) => input.value).get();
    } else if (el.id === "f-min") state.min = el.value;
    else if (el.id === "f-max") state.max = el.value;
    else if (el.id === "f-available") state.available = el.checked;
    else if (el.id === "f-sale") state.sale = el.checked;
    update();
  });

  const $drawer = $("#filters");
  const open = () => { $drawer.addClass("open"); $("body").addClass("no-scroll"); $("#close-filters").trigger("focus"); };
  const close = () => { $drawer.removeClass("open"); $("body").removeClass("no-scroll"); $("#open-filters").trigger("focus"); };
  $("#open-filters").on("click", open);
  $("#close-filters, #apply-filters").on("click", close);
  $("#reset-filters").on("click", resetAll);
  $("#product-grid").on("click", "[data-reset-filters]", resetAll);
  $(document).on("keydown", e => { if (e.key === "Escape" && $drawer.hasClass("open")) close(); });
}

/* Start-up */
function initCatalog() {
  try {
    allProducts = Products.all();
  } catch (e) {
    console.error(e);
    errorState($("#product-grid"));
    return;
  }
  readURL();
  $("#search").val(state.q);
  renderFilters();
  update();
  bindEvents();
  if (location.hash === "#search") $("#search").trigger("focus");
}

$(initCatalog);
