/* Admin (owner) prototype: add, edit and delete products, mark sale or sold out,
   manage orders, and back up or restore data. Everything is stored on this device only. */

const ORDER_STATUSES = ["new", "processing", "shipped", "done", "cancelled"];

/* Stats */
function renderStats() {
  const products = Products.all();
  const orders = Orders.all();
  $("#stats").html(`
    <div class="stat"><strong>${products.length}</strong><span>Produk</span></div>
    <div class="stat"><strong>${products.filter(p => p.status === "sold").length}</strong><span>Habis</span></div>
    <div class="stat"><strong>${orders.filter(o => o.status === "new").length}</strong><span>Pesanan baru</span></div>`);
}

/* Tabs, with arrow-key support */
function initTabs() {
  const $tabs = $('[role="tab"]');
  const select = $tab => {
    $tabs.each(function () {
      const on = this === $tab[0];
      $(this).attr({ "aria-selected": String(on), tabindex: on ? 0 : -1 });
      $("#" + $(this).attr("aria-controls")).prop("hidden", !on);
    });
    $tab.trigger("focus");
  };
  $tabs.on("click", function () { select($(this)); });
  $tabs.on("keydown", function (e) {
    const i = $tabs.index(this);
    if (e.key === "ArrowRight") select($tabs.eq((i + 1) % $tabs.length));
    if (e.key === "ArrowLeft") select($tabs.eq((i - 1 + $tabs.length) % $tabs.length));
  });
}

/* Product list */
function renderProducts() {
  const q = $("#admin-search").val().toLowerCase().trim();
  let list;
  try { list = Products.all(); } catch (e) { errorState($("#admin-products")); return; }
  list = list.filter(p => !q || p.name.toLowerCase().includes(q));

  $("#admin-products").html(list.length ? list.map(p => `
    <li class="admin-item">
      <img src="${escapeHTML(asset(p.images && p.images[0]))}" alt="" width="64" height="84" data-fallback>
      <div>
        <h3>${escapeHTML(p.name)}</h3>
        <p class="ai-meta">${LABELS.category[p.category]} · ${LABELS.gender[p.gender]} · ${p.sizes.join(", ")}</p>
        <div class="price price-sm">
          <span class="muted small">Mulai</span>
          <span class="price-now">${formatRupiah(Products.minPrice(p))}</span>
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
    : `<li>${emptyState("bx-closet", "Produk tidak ditemukan", "Coba kata kunci lain.")}</li>`);
  renderStats();
}

$("#admin-products")
  .on("click", "[data-edit]", function () {
    openEditor(Products.get($(this).attr("data-edit")));
  })
  .on("click", "[data-delete]", function () {
    const p = Products.get($(this).attr("data-delete"));
    if (p && confirm(`Hapus produk "${p.name}"? Tindakan ini tidak bisa dibatalkan.`)) {
      Products.remove(p.id);
      toast("Produk dihapus", "bx-trash");
      renderProducts();
    }
  })
  .on("change", "[data-status]", function () {
    const $select = $(this);
    const p = Products.get($select.attr("data-status"));
    if ($select.val() === "sale" && !(p.discountPct > 0)) {
      // A sale needs a discount percentage → open the editor with "sale" preselected
      $select.val(p.status);
      openEditor({ ...p, status: "sale" });
      return;
    }
    p.status = $select.val();
    Products.upsert(p);
    toast("Produk disimpan");
    renderProducts();
  });
$("#admin-search").on("input", renderProducts);
$("#add-product").on("click", () => openEditor(null));

/* Photo compression keeps localStorage small */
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

/* Product editor */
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

  const $m = openModal(`
    <h2 id="ed-title" class="modal-title">${isNew ? "Tambah produk" : "Edit produk"}</h2>
    <form id="ed-form" novalidate>
      <div class="field">
        <span class="label">Foto produk <span class="req" aria-hidden="true">*</span></span>
        <div class="photo-grid" id="ed-photos"></div>
        <input type="hidden" name="photoCount" id="ed-photo-count">
        <span class="hint">Pilih foto dari galeri/kamera. Foto otomatis dikompres.</span>
        <span class="error" id="ed-photo-err"><i class="bx bx-error-circle" aria-hidden="true"></i><span>Tambahkan minimal 1 foto</span></span>
      </div>

      ${field("ed-name", "Nama produk", `<input type="text" id="ed-name" name="name" value="${escapeHTML(p.name)}" required maxlength="80">`, true)}

      <div class="form-row">
        ${field("ed-category", "Kategori", `<select id="ed-category">${CATEGORIES.map(c => `<option value="${c.id}" ${p.category === c.id ? "selected" : ""}>${LABELS.category[c.id]}</option>`).join("")}</select>`)}
        ${field("ed-gender", "Gender", `<select id="ed-gender">${["girl", "boy", "unisex"].map(g => `<option value="${g}" ${p.gender === g ? "selected" : ""}>${LABELS.gender[g]}</option>`).join("")}</select>`)}
      </div>

      <fieldset class="field" id="ed-sizes-field">
        <legend class="label">Ukuran tersedia <span class="req" aria-hidden="true">*</span></legend>
        <div class="filter-options">${SIZES.map(s => `<label class="check-pill"><input type="checkbox" name="ed-size" value="${s}" ${p.sizes.includes(s) ? "checked" : ""}><span>${sizeLabel(s)}</span></label>`).join("")}</div>
        <span class="hint">Harga mengikuti daftar harga per ukuran (data.js → SIZE_GUIDE).</span>
        <span class="error"><i class="bx bx-error-circle" aria-hidden="true"></i><span>Pilih minimal 1 ukuran</span></span>
      </fieldset>

      <fieldset class="field">
        <legend class="label">Warna</legend>
        <div class="filter-options">${Object.keys(COLORS).map(c => `<label class="check-pill"><input type="checkbox" name="ed-color" value="${c}" ${(p.colors || []).includes(c) ? "checked" : ""}><span><span class="swatch" style="background:${COLORS[c]}"></span>${LABELS.color[c]}</span></label>`).join("")}</div>
      </fieldset>

      <div class="form-row">
        ${field("ed-status", "Status", `<select id="ed-status">${["available", "sale", "sold"].map(s => `<option value="${s}" ${p.status === s ? "selected" : ""}>${LABELS.status[s]}</option>`).join("")}</select>`)}
      </div>
      <div id="ed-sale-wrap">
        <div class="field">
          <label for="ed-sale">Diskon (%) <span class="req" aria-hidden="true">*</span></label>
          <input type="number" id="ed-sale" name="discountPct" inputmode="numeric" min="1" max="90" step="1" value="${p.discountPct || ""}">
          <span class="error"><i class="bx bx-error-circle" aria-hidden="true"></i><span>Isi diskon antara 1 dan 90%</span></span>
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

  const $form = $m.find("#ed-form");
  const isSale = () => $m.find("#ed-status").val() === "sale";

  function renderPhotos() {
    $m.find("#ed-photo-count").val(photos.length);
    $m.find("#ed-photos").html(photos.map((src, i) => `
      <div class="photo-thumb"><img src="${escapeHTML(asset(src))}" alt="Foto ${i + 1}" data-fallback>
        <button type="button" data-rm-photo="${i}" aria-label="Hapus foto ${i + 1}"><i class="bx bx-x" aria-hidden="true"></i></button></div>`).join("") +
      `<label class="photo-add" aria-label="Foto produk"><i class="bx bx-camera" aria-hidden="true"></i>
        <input type="file" accept="image/*" multiple id="ed-file"></label>`);
  }
  renderPhotos();
  $m.find("#ed-photos")
    .on("change", "#ed-file", async function () {
      for (const file of this.files) {
        try { photos.push(await compressImage(file)); } catch (err) { console.warn(err); }
      }
      renderPhotos();
      if ($m.find("#ed-photo-err").closest(".field").hasClass("invalid")) $m.find("#ed-photo-count").valid();
    })
    .on("click", "[data-rm-photo]", function () {
      photos.splice(Number($(this).attr("data-rm-photo")), 1);
      renderPhotos();
    });

  const toggleSale = () => { $m.find("#ed-sale-wrap").prop("hidden", !isSale()); };
  $m.find("#ed-status").on("change", toggleSale);
  toggleSale();
  $m.find("#ed-cancel").on("click", closeModal);

  $form.validate({
    ...FIELD_VALIDATION,
    ignore: "", // the photo count is a hidden input and must still be checked
    rules: {
      photoCount: { min: 1 },
      name: { required: true, normalizer: value => value.trim() },
      "ed-size": { required: true },
      discountPct: { required: { depends: isSale }, range: { param: [1, 90], depends: isSale } }
    },
    messages: {
      photoCount: "Tambahkan minimal 1 foto",
      "ed-size": "Pilih minimal 1 ukuran",
      discountPct: "Isi diskon antara 1 dan 90%"
    },
    invalidHandler(event, validator) {
      if (!validator.errorList.length) return;
      const bad = validator.errorList[0].element;
      // A missing photo points at the "add photo" button, not the hidden counter
      const target = bad.id === "ed-photo-count" ? $m.find("#ed-file")[0] : bad;
      $(target).closest(".field")[0].scrollIntoView({ behavior: "smooth", block: "center" });
      target.focus({ preventScroll: true });
    },
    submitHandler() {
      const sizes = $m.find('input[name="ed-size"]:checked').map((_, input) => input.value).get();
      const status = $m.find("#ed-status").val();
      const saved = {
        ...p,
        name: $m.find("#ed-name").val().trim(),
        category: $m.find("#ed-category").val(),
        gender: $m.find("#ed-gender").val(),
        sizes: SIZES.filter(s => sizes.includes(s)),
        colors: $m.find('input[name="ed-color"]:checked').map((_, input) => input.value).get(),
        status,
        discountPct: status === "sale" ? Number($m.find("#ed-sale").val()) || 0 : 0,
        fabric: $m.find("#ed-fabric").val().trim(),
        description: $m.find("#ed-desc").val().trim(),
        featured: $m.find("#ed-featured").prop("checked"),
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
    }
  });
}

/* Orders */
function renderOrders() {
  const orders = Orders.all();
  const $box = $("#admin-orders");
  if (!orders.length) {
    $box.html(emptyState("bx-receipt", "Belum ada pesanan", "Pesanan yang dikirim lewat checkout di perangkat ini akan muncul di sini."));
    return;
  }
  const locale = "id-ID";
  $box.html(orders.map(o => `
    <article class="order-card">
      <div class="order-head">
        <div><strong>${escapeHTML(o.id)}</strong><div class="muted small">${new Date(o.date).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" })}</div></div>
        <label class="visually-hidden" for="os-${o.id}">Status</label>
        <select class="select status-select" id="os-${o.id}" data-order-status="${o.id}">
          ${ORDER_STATUSES.map(s => `<option value="${s}" ${o.status === s ? "selected" : ""}>${LABELS.orderStatus[s]}</option>`).join("")}
        </select>
      </div>
      <ol class="order-items">
        ${o.lines.map(l => `<li>${escapeHTML(l.name)} (${l.size}) × ${l.qty} @ ${formatRupiah(l.unit)}</li>`).join("")}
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
    </article>`).join(""));
}
$("#admin-orders")
  .on("change", "[data-order-status]", function () {
    Orders.update($(this).attr("data-order-status"), { status: $(this).val() });
    toast("Status pesanan diperbarui");
    renderStats();
  })
  .on("click", "[data-del-order]", function () {
    if (confirm("Hapus pesanan ini dari daftar?")) {
      Orders.remove($(this).attr("data-del-order"));
      renderOrders();
      renderStats();
    }
  });

/* Backup and restore */
$("#export-data").on("click", () => {
  const data = { app: "meliboo", version: 1, exportedAt: new Date().toISOString(), products: Products.all(), orders: Orders.all() };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  $("<a>", { href: url, download: `meliboo-backup-${new Date().toISOString().slice(0, 10)}.json` })[0].click();
  URL.revokeObjectURL(url);
});
$("#import-data").on("change", async function () {
  const file = this.files[0];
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
  $(this).val("");
});
$("#reset-data").on("click", () => {
  if (confirm("Semua perubahan produk akan hilang dan kembali ke data bawaan. Lanjutkan?")) { Products.reset(); toast("Produk bawaan dipulihkan"); renderAll(); }
});

/* Start-up */
function renderAll() {
  renderProducts();
  renderOrders();
}
$(() => {
  initTabs();
  renderAll();
});
