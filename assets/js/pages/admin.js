/* =========================================================
   MELIBOO — Admin (owner) prototype
   Add / edit / delete products, mark sale or sold out,
   view & manage orders, backup / restore data.
   Data lives in localStorage on this device only.
   ========================================================= */

const $ = id => document.getElementById(id);
const ORDER_STATUSES = ["new", "processing", "shipped", "done", "cancelled"];

/* ---------- Stats ---------- */
function renderStats() {
  const products = Products.all();
  const orders = Orders.all();
  $("stats").innerHTML = `
    <div class="stat"><strong>${products.length}</strong><span>Produk</span></div>
    <div class="stat"><strong>${products.filter(p => p.status === "sold").length}</strong><span>Habis</span></div>
    <div class="stat"><strong>${orders.filter(o => o.status === "new").length}</strong><span>Pesanan baru</span></div>`;
}

/* ---------- Tabs (with arrow-key support) ---------- */
function initTabs() {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const select = tab => {
    tabs.forEach(tb => {
      const on = tb === tab;
      tb.setAttribute("aria-selected", on);
      tb.tabIndex = on ? 0 : -1;
      $(tb.getAttribute("aria-controls")).hidden = !on;
    });
    tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", e => {
      if (e.key === "ArrowRight") select(tabs[(i + 1) % tabs.length]);
      if (e.key === "ArrowLeft") select(tabs[(i - 1 + tabs.length) % tabs.length]);
    });
  });
}

/* ---------- Product list ---------- */
function renderProducts() {
  const q = $("admin-search").value.toLowerCase().trim();
  let list;
  try { list = Products.all(); } catch (e) { errorState($("admin-products")); return; }
  list = list.filter(p => !q || p.name.toLowerCase().includes(q));

  $("admin-products").innerHTML = list.length ? list.map(p => `
    <li class="admin-item">
      <img src="${escapeHTML(asset(p.images && p.images[0]))}" alt="" width="64" height="84" data-fallback>
      <div>
        <h3>${escapeHTML(p.name)}</h3>
        <p class="ai-meta">${LABELS.category[p.category]} · ${LABELS.gender[p.gender]} · ${p.sizes.join(", ")}</p>
        <div class="price" style="font-size:.9rem">
          <span class="muted small">Mulai</span>
          <span class="price-now" style="font-size:1rem">${formatRupiah(Products.minPrice(p))}</span>
          ${p.status === "sale" && p.discountPct ? `<span class="muted small">· Diskon ${p.discountPct}%</span>` : ""}
        </div>
      </div>
      <div class="ai-actions">
        <label class="visually-hidden" for="st-${p.id}">Status</label>
        <select class="select status-select" id="st-${p.id}" data-status="${p.id}">
          ${["available", "sale", "sold"].map(s => `<option value="${s}" ${p.status === s ? "selected" : ""}>${LABELS.status[s]}</option>`).join("")}
        </select>
        <button type="button" class="btn btn-sm btn-outline" data-edit="${p.id}"><i class="bx bx-edit" aria-hidden="true"></i>Edit</button>
        <button type="button" class="btn btn-sm btn-danger" data-delete="${p.id}" aria-label="Hapus ${escapeHTML(p.name)}"><i class="bx bx-trash" aria-hidden="true"></i></button>
      </div>
    </li>`).join("")
    : `<li>${emptyState("bx-closet", "Produk tidak ditemukan", "Coba kata kunci lain atau reset filter.")}</li>`;
  renderStats();
}

$("admin-products").addEventListener("click", e => {
  const edit = e.target.closest("[data-edit]");
  const del = e.target.closest("[data-delete]");
  if (edit) openEditor(Products.get(edit.dataset.edit));
  if (del) {
    const p = Products.get(del.dataset.delete);
    if (p && confirm(`Hapus produk "${p.name}"? Tindakan ini tidak bisa dibatalkan.`)) {
      Products.remove(p.id);
      toast("Produk dihapus", "bx-trash");
      renderProducts();
    }
  }
});
$("admin-products").addEventListener("change", e => {
  const sel = e.target.closest("[data-status]");
  if (!sel) return;
  const p = Products.get(sel.dataset.status);
  if (sel.value === "sale" && !(p.discountPct > 0)) {
    // A sale needs a discount percentage → open the editor with "sale" preselected
    sel.value = p.status;
    openEditor({ ...p, status: "sale" });
    return;
  }
  p.status = sel.value;
  Products.upsert(p);
  toast("Produk disimpan");
  renderProducts();
});
$("admin-search").addEventListener("input", renderProducts);
$("add-product").addEventListener("click", () => openEditor(null));

/* ---------- Photo compression (keeps localStorage small) ---------- */
function compressImage(file, maxSize = 900, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/* ---------- Product editor ---------- */
function openEditor(product) {
  const isNew = !product;
  const p = product ? structuredClone(product) : {
    id: Products.newId(), name: "", category: CATEGORIES[0].id, gender: "unisex", sizes: [...SIZES], colors: [],
    discountPct: 0, status: "available", featured: false,
    fabric: "", description: "", images: [], createdAt: new Date().toISOString().slice(0, 10)
  };
  let photos = [...(p.images || [])];

  const field = (id, label, input, req = false) =>
    `<div class="field"><label for="${id}">${label}${req ? ' <span class="req" aria-hidden="true">*</span>' : ""}</label>${input}
     <span class="error"><i class="bx bx-error-circle" aria-hidden="true"></i><span>Wajib diisi</span></span></div>`;

  const m = openModal(`
    <h2 id="ed-title" class="modal-title"><i class="bx ${isNew ? "bx-plus-circle" : "bx-edit"}" aria-hidden="true"></i>${(isNew ? "Tambah produk" : "Edit produk")}</h2>
    <form id="ed-form" novalidate>
      <div class="field">
        <span class="label">Foto produk <span class="req" aria-hidden="true">*</span></span>
        <div class="photo-grid" id="ed-photos"></div>
        <span class="hint">Pilih foto dari galeri/kamera. Foto otomatis dikompres.</span>
        <span class="error" id="ed-photo-err"><i class="bx bx-error-circle" aria-hidden="true"></i>Tambahkan minimal 1 foto</span>
      </div>

      ${field("ed-name", "Nama produk", `<input type="text" id="ed-name" value="${escapeHTML(p.name)}" required maxlength="80">`, true)}

      <div class="form-row">
        ${field("ed-category", "Kategori", `<select id="ed-category">${CATEGORIES.map(c => `<option value="${c.id}" ${p.category === c.id ? "selected" : ""}>${LABELS.category[c.id]}</option>`).join("")}</select>`)}
        ${field("ed-gender", "Gender", `<select id="ed-gender">${["girl", "boy", "unisex"].map(g => `<option value="${g}" ${p.gender === g ? "selected" : ""}>${LABELS.gender[g]}</option>`).join("")}</select>`)}
      </div>

      <fieldset class="field" style="border:0;padding:0;margin:0 0 14px" id="ed-sizes-field">
        <legend class="label" style="margin-bottom:6px">Ukuran tersedia <span class="req" aria-hidden="true">*</span></legend>
        <div class="filter-options">${SIZES.map(s => `<label class="check-pill"><input type="checkbox" name="ed-size" value="${s}" ${p.sizes.includes(s) ? "checked" : ""}><span>${sizeLabel(s)}</span></label>`).join("")}</div>
        <span class="hint">Harga mengikuti daftar harga per ukuran (data.js → SIZE_GUIDE).</span>
        <span class="error"><i class="bx bx-error-circle" aria-hidden="true"></i>Pilih minimal 1 ukuran</span>
      </fieldset>

      <fieldset class="field" style="border:0;padding:0;margin:0 0 14px">
        <legend class="label" style="margin-bottom:6px">Warna</legend>
        <div class="filter-options">${Object.keys(COLORS).map(c => `<label class="check-pill"><input type="checkbox" name="ed-color" value="${c}" ${(p.colors || []).includes(c) ? "checked" : ""}><span><span class="swatch" style="background:${COLORS[c]}"></span>${LABELS.color[c]}</span></label>`).join("")}</div>
      </fieldset>

      <div class="form-row">
        ${field("ed-status", "Status", `<select id="ed-status">${["available", "sale", "sold"].map(s => `<option value="${s}" ${p.status === s ? "selected" : ""}>${LABELS.status[s]}</option>`).join("")}</select>`)}
      </div>
      <div id="ed-sale-wrap">
        <div class="field">
          <label for="ed-sale">Diskon (%) <span class="req" aria-hidden="true">*</span></label>
          <input type="number" id="ed-sale" inputmode="numeric" min="1" max="90" step="1" value="${p.discountPct || ""}">
          <span class="error"><i class="bx bx-error-circle" aria-hidden="true"></i>Isi diskon antara 1 dan 90%</span>
        </div>
      </div>

      ${field("ed-fabric", "Bahan", `<input type="text" id="ed-fabric" value="${escapeHTML(p.fabric || "")}" maxlength="120">`)}
      ${field("ed-desc", "Deskripsi", `<textarea id="ed-desc" rows="4" maxlength="600">${escapeHTML(p.description || "")}</textarea>`)}

      <label class="switch-row"><input type="checkbox" id="ed-featured" ${p.featured ? "checked" : ""}> Tampilkan di beranda</label>

      <div class="form-actions">
        <button type="button" class="btn btn-ghost" id="ed-cancel">Batal</button>
        <button type="submit" class="btn btn-primary"><i class="bx bx-save" aria-hidden="true"></i>Simpan</button>
      </div>
    </form>`, { labelledBy: "ed-title" });

  const form = m.querySelector("#ed-form");
  const q = sel => m.querySelector(sel);

  function renderPhotos() {
    q("#ed-photos").innerHTML = photos.map((src, i) => `
      <div class="photo-thumb"><img src="${escapeHTML(asset(src))}" alt="Foto ${i + 1}" data-fallback>
        <button type="button" data-rm-photo="${i}" aria-label="Hapus foto ${i + 1}"><i class="bx bx-x" aria-hidden="true"></i></button></div>`).join("") +
      `<label class="photo-add" aria-label="Foto produk"><i class="bx bx-camera" aria-hidden="true"></i>
        <input type="file" accept="image/*" multiple id="ed-file"></label>`;
    q("#ed-file").addEventListener("change", async e => {
      for (const file of e.target.files) {
        try { photos.push(await compressImage(file)); } catch (err) { console.warn(err); }
      }
      q("#ed-photo-err").closest(".field").classList.remove("invalid");
      renderPhotos();
    });
  }
  renderPhotos();
  q("#ed-photos").addEventListener("click", e => {
    const b = e.target.closest("[data-rm-photo]");
    if (b) { photos.splice(Number(b.dataset.rmPhoto), 1); renderPhotos(); }
  });

  const toggleSale = () => { q("#ed-sale-wrap").hidden = q("#ed-status").value !== "sale"; };
  q("#ed-status").addEventListener("change", toggleSale);
  toggleSale();
  q("#ed-cancel").addEventListener("click", closeModal);
  form.addEventListener("input", e => { const f = e.target.closest(".field"); if (f) f.classList.remove("invalid"); });

  form.addEventListener("submit", e => {
    e.preventDefault();
    const num = sel => Number(q(sel).value) || 0;
    const sizes = [...m.querySelectorAll('input[name="ed-size"]:checked')].map(i => i.value);
    const status = q("#ed-status").value;
    const discountPct = num("#ed-sale");

    const bad = [];
    const mark = (sel, invalid) => { q(sel).closest(".field").classList.toggle("invalid", invalid); if (invalid) bad.push(sel); };
    mark("#ed-photo-err", photos.length === 0);
    mark("#ed-name", !q("#ed-name").value.trim());
    q("#ed-sizes-field").classList.toggle("invalid", sizes.length === 0);
    if (!sizes.length) bad.push("#ed-sizes-field");
    mark("#ed-sale", status === "sale" && (discountPct < 1 || discountPct > 90));
    if (bad.length) {
      const first = q(bad[0]);
      first.scrollIntoView({ behavior: "smooth", block: "center" });
      if (first.focus) first.focus({ preventScroll: true });
      return;
    }

    const saved = {
      ...p,
      name: q("#ed-name").value.trim(),
      category: q("#ed-category").value,
      gender: q("#ed-gender").value,
      sizes: SIZES.filter(s => sizes.includes(s)),
      colors: [...m.querySelectorAll('input[name="ed-color"]:checked')].map(i => i.value),
      status,
      discountPct: status === "sale" ? discountPct : 0,
      fabric: q("#ed-fabric").value.trim(),
      description: q("#ed-desc").value.trim(),
      featured: q("#ed-featured").checked,
      images: photos
    };
    try {
      Products.upsert(saved);
    } catch (err) {
      toast("Penyimpanan browser penuh. Gunakan foto lebih sedikit/kecil.", "bx-error-circle");
      return;
    }
    closeModal();
    toast("Produk disimpan");
    renderProducts();
  });
}

/* ---------- Orders ---------- */
function renderOrders() {
  const orders = Orders.all();
  const box = $("admin-orders");
  if (!orders.length) {
    box.innerHTML = emptyState("bx-receipt", "Belum ada pesanan", "Pesanan yang dikirim lewat checkout di perangkat ini akan muncul di sini.");
    return;
  }
  const locale = "id-ID";
  box.innerHTML = orders.map(o => `
    <article class="order-card">
      <div class="order-head">
        <div><strong>${escapeHTML(o.id)}</strong><div class="muted small">${new Date(o.date).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" })}</div></div>
        <label class="visually-hidden" for="os-${o.id}">Status</label>
        <select class="select status-select" id="os-${o.id}" data-order-status="${o.id}">
          ${ORDER_STATUSES.map(s => `<option value="${s}" ${o.status === s ? "selected" : ""}>${LABELS.orderStatus[s]}</option>`).join("")}
        </select>
      </div>
      <ol class="order-items">
        ${o.lines.map(l => `<li>${escapeHTML(l.name)} — ${l.size} × ${l.qty} @ ${formatRupiah(l.unit)}</li>`).join("")}
      </ol>
      <div class="order-meta">
        <span><strong>Total:</strong> ${formatRupiah(o.total)}</span>
        <span><strong>Nama:</strong> ${escapeHTML(o.customer.name)} · ${escapeHTML(o.customer.phone)}</span>
        ${o.customer.address ? `<span><strong>Alamat:</strong> ${escapeHTML(o.customer.address)}${o.customer.city ? ", " + escapeHTML(o.customer.city) : ""} ${escapeHTML(o.customer.postal || "")}</span>` : ""}
        <span><strong>Pengiriman:</strong> ${escapeHTML(o.customer.shippingName)} · <strong>Pembayaran:</strong> ${escapeHTML(o.customer.paymentName)}</span>
        ${o.customer.notes ? `<span><strong>Catatan:</strong> ${escapeHTML(o.customer.notes)}</span>` : ""}
      </div>
      <div class="order-actions">
        <a class="btn btn-sm btn-wa" href="${WA.link("", WA.normalizeNumber(o.customer.phone))}" target="_blank" rel="noopener"><i class="bx bxl-whatsapp" aria-hidden="true"></i>Chat pembeli</a>
        <button type="button" class="btn btn-sm btn-danger" data-del-order="${o.id}"><i class="bx bx-trash" aria-hidden="true"></i>Hapus</button>
      </div>
    </article>`).join("");
}
$("admin-orders").addEventListener("change", e => {
  const sel = e.target.closest("[data-order-status]");
  if (!sel) return;
  Orders.update(sel.dataset.orderStatus, { status: sel.value });
  toast("Produk disimpan");
  renderStats();
});
$("admin-orders").addEventListener("click", e => {
  const b = e.target.closest("[data-del-order]");
  if (b && confirm("Hapus pesanan ini dari daftar?")) {
    Orders.remove(b.dataset.delOrder);
    renderOrders();
    renderStats();
  }
});

/* ---------- Backup / restore ---------- */
$("export-data").addEventListener("click", () => {
  const data = { app: "malibu", version: 1, exportedAt: new Date().toISOString(), products: Products.all(), orders: Orders.all() };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `malibu-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
});
$("import-data").addEventListener("change", async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data.products) || !data.products.every(p => p.id && p.name && Array.isArray(p.sizes))) throw new Error("bad");
    Products.saveAll(data.products);
    if (Array.isArray(data.orders)) writeJSON(KEYS.orders, data.orders);
    toast("Data berhasil dipulihkan");
    renderAll();
  } catch (err) {
    toast("File backup tidak valid", "bx-error-circle");
  }
  e.target.value = "";
});
$("reset-data").addEventListener("click", () => {
  if (confirm("Semua perubahan produk akan hilang dan kembali ke data bawaan. Lanjutkan?")) { Products.reset(); toast("Produk disimpan"); renderAll(); }
});

/* ---------- Init ---------- */
function renderAll() {
  renderProducts();
  renderOrders();
  renderStats();
}
initTabs();
renderAll();
