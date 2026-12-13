/* Product detail page: gallery, size and quantity, add to cart, order via WhatsApp, related products. */

const productId = new URLSearchParams(location.search).get("id");
let selectedSize = null;
let qty = 1;
let photoIndex = 0;

function colorDots(p) {
  return `<span class="color-dots">${(p.colors || []).map(c =>
    `<span><span class="swatch" style="background:${COLORS[c] || "#ccc"}"></span>${LABELS.color[c]}</span>`).join("")}</span>`;
}

function renderProduct() {
  const $root = $("#product-root");
  let p;
  try {
    p = Products.get(productId);
  } catch (e) {
    console.error(e);
    errorState($root);
    return;
  }

  if (!p) {
    document.title = `Produk tidak ditemukan – ${STORE.name}`;
    $root.html(emptyState("bx-error-circle", "Produk tidak ditemukan", "Produk ini mungkin sudah dihapus. Silakan lihat katalog.",
      `<a href="${pageUrl("catalog.html")}" class="btn btn-primary">Lihat katalog</a>`));
    return;
  }

  document.title = `${p.name} – ${STORE.name}`;
  const sold = p.status === "sold";
  const images = p.images && p.images.length ? p.images.map(asset) : [""];
  if (photoIndex >= images.length) photoIndex = 0;

  $root.html(`
    <nav aria-label="Breadcrumb">
      <ol class="breadcrumb">
        <li><a href="${pageUrl("index.html")}">Beranda</a></li>
        <li><a href="${pageUrl("catalog.html")}">Katalog</a></li>
        <li><a href="${pageUrl(`catalog.html?category=${p.category}`)}">${LABELS.category[p.category]}</a></li>
        <li aria-current="page">${escapeHTML(p.name)}</li>
      </ol>
    </nav>

    <div class="pd">
      <div class="gallery">
        <div class="gallery-main" id="gallery-main" role="button" tabindex="0" aria-label="${escapeHTML(p.name)} – zoom">
          <img src="${escapeHTML(images[photoIndex])}" alt="${escapeHTML(p.name)} – Foto ${photoIndex + 1}" width="600" height="800" data-fallback id="main-photo">
          <div class="card-tags">${statusBadge(p)}</div>
          ${wishButton(p)}
        </div>
        ${images.length > 1 ? `<div class="gallery-thumbs" role="group" aria-label="Foto produk">
          ${images.map((src, i) => `<button type="button" data-photo="${i}" aria-current="${i === photoIndex}" aria-label="Foto ${i + 1}">
            <img src="${escapeHTML(src)}" alt="" width="72" height="96" loading="lazy" data-fallback></button>`).join("")}
        </div>` : ""}
      </div>

      <div class="pd-info">
        <div class="pd-meta">
          <span class="meta-chip"><i class="bx ${(CATEGORIES.find(c => c.id === p.category) || {}).icon || "bx-tag"}" aria-hidden="true"></i>${LABELS.category[p.category]}</span>
          <span class="meta-chip"><i class="bx bx-child" aria-hidden="true"></i>${LABELS.gender[p.gender]}</span>
          <span class="meta-chip ${sold ? "meta-chip-sold" : "meta-chip-ok"}"><i class="bx ${sold ? "bx-x-circle" : "bx-check-circle"}" aria-hidden="true"></i>${LABELS.status[sold ? "sold" : "available"]}</span>
        </div>
        <h1>${escapeHTML(p.name)}</h1>
        <div id="price-box" aria-live="polite">${priceHTML(p, { large: true, size: selectedSize })}</div>
        <div class="wholesale-box"><i class="bx bx-package" aria-hidden="true"></i>
          <span>Harga tergantung ukuran: ${SIZE_GUIDE.filter(r => p.sizes.includes(r.size)).map(r => `<strong>${r.size}</strong> ${formatRupiah(Products.unitPrice(p, r.size))}`).join(" · ")}</span>
        </div>

        <div class="option-head">
          <span class="label" id="size-label">Pilih ukuran</span>
          <button type="button" class="link-btn" id="size-guide-btn"><i class="bx bx-ruler" aria-hidden="true"></i>Panduan ukuran</button>
        </div>
        <div class="size-options" id="size-options" role="radiogroup" aria-labelledby="size-label">
          ${SIZES.map(s => {
            const has = p.sizes.includes(s);
            return `<label class="size-opt"><input type="radio" name="size" value="${s}" ${selectedSize === s ? "checked" : ""} ${!has || sold ? "disabled" : ""}>
              <span>${s}<small>${(SIZE_GUIDE.find(r => r.size === s) || {}).age || ""} th</small></span></label>`;
          }).join("")}
        </div>
        <p class="size-error" id="size-error" role="alert" hidden><i class="bx bx-error-circle" aria-hidden="true"></i>Pilih ukuran dulu ya</p>

        <div class="option-head"><span class="label" id="qty-label">Jumlah</span></div>
        <div class="qty" role="group" aria-labelledby="qty-label">
          <button type="button" id="qty-minus" aria-label="Kurangi jumlah" ${sold ? "disabled" : ""}><i class="bx bx-minus" aria-hidden="true"></i></button>
          <input type="number" id="qty-input" value="${qty}" min="1" max="999" inputmode="numeric" aria-labelledby="qty-label" ${sold ? "disabled" : ""}>
          <button type="button" id="qty-plus" aria-label="Tambah jumlah" ${sold ? "disabled" : ""}><i class="bx bx-plus" aria-hidden="true"></i></button>
        </div>

        <div class="pd-actions">
          ${sold
            ? `<button type="button" class="btn btn-primary btn-block" disabled><i class="bx bx-block" aria-hidden="true"></i>Stok habis</button>
               <a href="${WA.link(WA.askMessage(p))}" target="_blank" rel="noopener" class="btn btn-wa btn-block"><i class="bx bxl-whatsapp" aria-hidden="true"></i>Tanya via WhatsApp</a>`
            : `<button type="button" class="btn btn-primary btn-block" id="add-cart"><i class="bx bx-cart-add" aria-hidden="true"></i>Tambah ke keranjang</button>
               <button type="button" class="btn btn-wa btn-block" id="order-wa"><i class="bx bxl-whatsapp" aria-hidden="true"></i>Pesan via WhatsApp</button>`}
        </div>
        <div class="pd-secondary">
          <button type="button" class="btn btn-sm btn-ghost" id="share-btn"><i class="bx bx-share-alt" aria-hidden="true"></i>Bagikan</button>
          ${sold ? "" : `<a href="${WA.link(WA.askMessage(p))}" target="_blank" rel="noopener" class="btn btn-sm btn-ghost"><i class="bx bx-message-rounded-dots" aria-hidden="true"></i>Tanya via WhatsApp</a>`}
        </div>

        <section class="panel" aria-labelledby="desc-title">
          <h2 id="desc-title">Deskripsi</h2>
          <p>${escapeHTML(p.description)}</p>
        </section>
        <section class="panel" aria-labelledby="details-title">
          <h2 id="details-title">Detail produk</h2>
          <dl class="detail-list">
            <dt>Bahan</dt><dd>${escapeHTML(p.fabric)}</dd>
            <dt>Ukuran tersedia</dt><dd>${p.sizes.map(sizeLabel).join(", ")}</dd>
            <dt>Warna</dt><dd>${colorDots(p)}</dd>
            <dt>Gender</dt><dd>${LABELS.gender[p.gender]}</dd>
            <dt>Kategori</dt><dd>${LABELS.category[p.category]}</dd>
            <dt>Status stok</dt><dd>${LABELS.status[p.status]}</dd>
          </dl>
        </section>
      </div>
    </div>

    ${sold ? "" : `<div class="sticky-buy">
      <button type="button" class="btn btn-wa" id="sticky-wa" aria-label="Pesan via WhatsApp"><i class="bx bxl-whatsapp" aria-hidden="true"></i></button>
      <button type="button" class="btn btn-primary" id="sticky-add"><i class="bx bx-cart-add" aria-hidden="true"></i>Tambah ke keranjang</button>
    </div>`}`);

  bindProduct(p, images);
  renderRelated(p);
}

function requireSize() {
  if (selectedSize) return true;
  const $box = $("#size-options");
  $("#size-error").prop("hidden", false);
  $box.removeClass("shake");
  void $box[0].offsetWidth; // restart animation
  $box.addClass("shake");
  $box[0].scrollIntoView({ behavior: "smooth", block: "center" });
  const first = $box.find("input:not(:disabled)")[0];
  if (first) first.focus({ preventScroll: true });
  toast("Pilih ukuran dulu ya", "bx-error-circle");
  return false;
}

function bindProduct(p, images) {
  // Gallery
  $("[data-photo]").on("click", function () {
    photoIndex = Number($(this).attr("data-photo"));
    $("#main-photo").attr({ src: images[photoIndex], alt: `${p.name} – Foto ${photoIndex + 1}` });
    $("[data-photo]").attr("aria-current", "false");
    $(this).attr("aria-current", "true");
  });
  $("#gallery-main").on("click keydown", e => {
    if ($(e.target).closest("[data-wish]").length) return;
    if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    openModal(`<img src="${escapeHTML(images[photoIndex])}" alt="${escapeHTML(p.name)}">`)
      .find(".modal").addClass("modal-image");
  });

  $("#size-guide-btn").on("click", openSizeGuide);
  $("#share-btn").on("click", async () => {
    const url = WA.productUrl(p.id);
    if (navigator.share) {
      try { await navigator.share({ title: p.name, text: `${p.name} – mulai ${formatRupiah(Products.minPrice(p))}`, url }); } catch (e) { /* cancelled */ }
    } else {
      try { await navigator.clipboard.writeText(url); toast("Link produk disalin", "bx-link"); }
      catch (e) { window.open(WA.link(`${p.name}\n${url}`, ""), "_blank"); }
    }
  });

  if (p.status === "sold") return;

  // Size
  $("#size-options").on("change", "input", function () {
    selectedSize = $(this).val();
    $("#size-error").prop("hidden", true);
    $("#price-box").html(priceHTML(p, { large: true, size: selectedSize }));
  });

  // Quantity
  const setQty = v => {
    qty = Math.max(1, Math.min(999, parseInt(v, 10) || 1));
    $("#qty-input").val(qty);
    $("#qty-minus").prop("disabled", qty <= 1);
  };
  setQty(qty);
  $("#qty-minus").on("click", () => setQty(qty - 1));
  $("#qty-plus").on("click", () => setQty(qty + 1));
  $("#qty-input").on("change", function () { setQty($(this).val()); });

  // Actions
  const addToCart = () => {
    if (!requireSize()) return;
    try {
      Cart.add(p.id, selectedSize, qty);
      toast(`Ditambahkan ke keranjang · ${selectedSize} × ${qty}`, "bx-cart-add");
    } catch (e) {
      toast("Keranjang gagal disimpan. Coba muat ulang halaman.", "bx-error-circle");
    }
  };
  const orderWA = () => {
    if (!requireSize()) return;
    window.open(WA.link(WA.quickOrderMessage(p, selectedSize, qty)), "_blank", "noopener");
  };
  $("#add-cart, #sticky-add").on("click", addToCart);
  $("#order-wa, #sticky-wa").on("click", orderWA);
}

function renderRelated(p) {
  const all = Products.all().filter(x => x.id !== p.id && x.status !== "sold");
  const related = all.filter(x => x.category === p.category)
    .concat(all.filter(x => x.category !== p.category && x.gender === p.gender))
    .concat(all)
    .filter((x, i, arr) => arr.findIndex(y => y.id === x.id) === i)
    .slice(0, 4);
  $("#related-section").prop("hidden", !related.length);
  $("#related-grid").html(related.map(productCard).join(""));
}

$(renderProduct);
