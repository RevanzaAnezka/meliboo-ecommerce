/* Shared UI on every page: header, footer, bottom nav, product cards, toast, dialogs and error states. */

const PAGE = $("body").data("page") || "";

/* Header */
function brandHTML() {
  return `<span class="brand-mark"><img src="${asset("assets/images/logo-transparent.png")}" alt="" width="78" height="78"></span>
        <span class="brand-text">
          <strong>${STORE.name.toLowerCase()}</strong>
          <small data-brand-tagline>${STORE.tagline}</small>
        </span>`;
}

function renderHeader() {
  const $header = $("#site-header");
  if (!$header.length) return;
  const link = (href, label, page) =>
    `<a href="${pageUrl(href)}" class="nav-link${PAGE === page ? " active" : ""}"${PAGE === page ? ' aria-current="page"' : ""}>${label}</a>`;

  $header.addClass("site-header").html(`
    <a class="skip-link" href="#main">Langsung ke konten</a>
    <div class="topbar">
      <div class="container topbar-inner">
        <span><i class="bx bxl-whatsapp" aria-hidden="true"></i> Pesan mudah lewat WhatsApp</span>
        <span><i class="bx bx-store-alt" aria-hidden="true"></i> Toko di Cipulir Mall, Jakarta</span>
      </div>
    </div>
    <div class="header-main">
      <div class="container header-inner">
        <a href="${pageUrl(`index.html`)}" class="brand" aria-label="${STORE.name} – ${STORE.tagline}">
          ${brandHTML()}
        </a>
        <nav class="main-nav" aria-label="Navigasi utama">
          ${link("index.html", "Beranda", "home")}
          ${link("catalog.html", "Katalog", "catalog")}
          ${link("about.html", "Info Toko", "about")}
        </nav>
        ${PAGE === "catalog" || PAGE === "admin" ? "" : `
        <form class="search-bar header-search" role="search" action="${pageUrl(`catalog.html`)}" method="get">
          <label for="header-q" class="visually-hidden">Cari produk</label>
          <i class="bx bx-search" aria-hidden="true"></i>
          <input type="search" id="header-q" name="q" placeholder="Cari motif: dino, CEO, teddy…" autocomplete="off">
        </form>`}
        <div class="header-actions">
          <a href="${pageUrl(`catalog.html#search`)}" class="icon-btn hide-desktop" aria-label="Cari produk"><i class="bx bx-search" aria-hidden="true"></i></a>
          <a href="${pageUrl(`wishlist.html`)}" class="icon-btn hide-mobile" aria-label="Wishlist">
            <i class="bx bx-heart" aria-hidden="true"></i><span class="badge" data-wish-count hidden></span>
          </a>
          <a href="${pageUrl(`cart.html`)}" class="icon-btn hide-mobile" aria-label="Keranjang">
            <i class="bx bx-shopping-bag" aria-hidden="true"></i><span class="badge" data-cart-count hidden></span>
          </a>
        </div>
      </div>
    </div>`);
}

/* Bottom navigation for one-handed phone use */
function renderBottomNav() {
  const item = (href, icon, iconActive, label, page, badge = "") =>
    `<a href="${pageUrl(href)}" class="${PAGE === page ? "active" : ""}"${PAGE === page ? ' aria-current="page"' : ""}>
       <span class="bn-icon"><i class="bx ${PAGE === page ? iconActive : icon}" aria-hidden="true"></i>${badge}</span>
       <span>${label}</span>
     </a>`;
  $("<nav>", { "class": "bottom-nav", "aria-label": "Navigasi bawah" })
    .html(
      item("index.html", "bx-home-alt", "bxs-home", "Beranda", "home") +
      item("catalog.html", "bx-grid-alt", "bxs-grid-alt", "Katalog", "catalog") +
      item("wishlist.html", "bx-heart", "bxs-heart", "Wishlist", "wishlist", '<span class="badge" data-wish-count hidden></span>') +
      item("cart.html", "bx-shopping-bag", "bxs-shopping-bag", "Keranjang", "cart", '<span class="badge" data-cart-count hidden></span>') +
      item("about.html", "bx-store-alt", "bxs-store-alt", "Info Toko", "about"))
    .appendTo("body");
}

/* Floating WhatsApp button */
function renderFloatingWA() {
  if (PAGE === "admin" || PAGE === "cart") return;
  $("<a>", {
    "class": "wa-float",
    href: WA.link(WA.generalMessage()),
    target: "_blank",
    rel: "noopener",
    "aria-label": "Chat WhatsApp",
    html: '<i class="bx bxl-whatsapp" aria-hidden="true"></i>'
  }).appendTo("body");
}

/* Footer */
function socialLinks() {
  const links = [
    { href: WA.link(WA.generalMessage()), icon: "bxl-whatsapp", label: "WhatsApp " + STORE.whatsappDisplay },
    STORE.instagram && { href: STORE.instagram, icon: "bxl-instagram", label: "Instagram " + STORE.instagramHandle },
    STORE.tiktok && { href: STORE.tiktok, icon: "bxl-tiktok", label: "TikTok " + STORE.tiktokHandle },
    STORE.facebook && { href: STORE.facebook, icon: "bxl-facebook-circle", label: "Facebook" }
  ].filter(Boolean);
  return links.map(l => `<a href="${l.href}" target="_blank" rel="noopener" class="social-btn" aria-label="${escapeHTML(l.label)}"><i class="bx ${l.icon}" aria-hidden="true"></i></a>`).join("");
}

function renderFooter() {
  const $footer = $("#site-footer");
  if (!$footer.length) return;
  $footer.addClass("site-footer").html(`
    <div class="container footer-grid">
      <div>
        <a href="${pageUrl(`index.html`)}" class="brand brand-footer">
          ${brandHTML()}
        </a>
        <p>Grosir pakaian anak di Cipulir Mall. Pesan mudah lewat WhatsApp.</p>
        <div class="socials">${socialLinks()}</div>
      </div>
      <div>
        <h2 class="footer-title">Tautan</h2>
        <ul class="footer-links">
          <li><a href="${pageUrl(`catalog.html`)}">Katalog</a></li>
          <li><a href="${pageUrl(`wishlist.html`)}">Wishlist</a></li>
          <li><a href="${pageUrl(`cart.html`)}">Keranjang</a></li>
          <li><a href="${pageUrl(`about.html`)}">Info Toko</a></li>
          ${IS_LOCAL ? `<li><a href="${pageUrl(`admin.html`)}">Admin</a></li>` : ""}
        </ul>
      </div>
      <div>
        <h2 class="footer-title">Hubungi kami</h2>
        <ul class="footer-contact">
          <li><i class="bx bxl-whatsapp" aria-hidden="true"></i> ${STORE.whatsappDisplay}</li>
          <li><i class="bx bxl-instagram" aria-hidden="true"></i> ${STORE.instagramHandle}</li>
          <li><i class="bx bx-map" aria-hidden="true"></i> <span data-store-address>${escapeHTML(STORE.address)}</span></li>
        </ul>
      </div>
    </div>
    <div class="container footer-bottom">
      <span>© ${new Date().getFullYear()} ${STORE.name}. <span>Hak cipta dilindungi.</span></span>
    </div>`);
}

/* Cart and wishlist badges */
function updateBadges() {
  let cart = 0, wish = 0;
  try { cart = Cart.count(); wish = Wishlist.count(); } catch (e) { /* ignore */ }
  $("[data-cart-count]").text(cart > 99 ? "99+" : String(cart)).prop("hidden", cart === 0);
  $("[data-wish-count]").text(String(wish)).prop("hidden", wish === 0);
}

/* Toast, announced to screen readers */
let toastTimer;
function toast(message, icon = "bx-check-circle") {
  let $toast = $("#toast");
  if (!$toast.length) {
    $toast = $("<div>", { id: "toast", "class": "toast", role: "status", "aria-live": "polite" }).appendTo("body");
  }
  $toast.html(`<i class="bx ${icon}" aria-hidden="true"></i><span>${escapeHTML(message)}</span>`).addClass("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $toast.removeClass("show"), 2600);
}

/* Dialog */
/** Opens a dialog and returns its overlay as a jQuery object. */
function openModal(html, { labelledBy } = {}) {
  closeModal();
  const lastFocus = document.activeElement;
  const $overlay = $(`<div class="modal-overlay">
      <div class="modal" role="dialog" aria-modal="true" ${labelledBy ? `aria-labelledby="${labelledBy}"` : ""}>
        <button type="button" class="icon-btn modal-close" aria-label="Tutup"><i class="bx bx-x" aria-hidden="true"></i></button>
        ${html}
      </div>
    </div>`).appendTo("body");
  $("body").addClass("no-scroll");

  const close = () => { closeModal(); if (lastFocus) lastFocus.focus(); };
  $overlay.on("click", e => { if (e.target === $overlay[0]) close(); });
  $overlay.find(".modal-close").on("click", close);
  $(document).on("keydown.modal", e => { if (e.key === "Escape") close(); });

  requestAnimationFrame(() => {
    $overlay.addClass("show");
    $overlay.find(".modal-close").trigger("focus");
  });
  return $overlay;
}
function closeModal() {
  $(document).off("keydown.modal");
  $(".modal-overlay").remove();
  $("body").removeClass("no-scroll");
}

/* Size guide dialog */
function openSizeGuide() {
  const cm = n => String(n).replace(".", ",");
  const rows = SIZE_GUIDE.map(r => `<tr><th scope="row">${r.size}</th><td>${r.age}</td><td>${cm(r.shirtLength)}</td><td>${cm(r.chest)}</td><td>${cm(r.pantsLength)}</td><td>${formatRupiah(r.price)}</td><td>${formatRupiah(r.dozenPrice)}</td></tr>`).join("");
  openModal(`
    <h2 id="sg-title" class="modal-title">Panduan ukuran</h2>
    <div class="table-wrap">
      <table class="size-table">
        <thead><tr><th scope="col">Ukuran</th><th scope="col">Estimasi usia (th)</th><th scope="col">Panjang baju</th><th scope="col">Lebar dada</th><th scope="col">Panjang celana</th><th scope="col">Harga / set</th><th scope="col">Harga / lusin</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <p class="muted small">Ukuran dalam cm dan bisa berbeda ±1–2 cm karena proses produksi. Usia hanya perkiraan karena setiap anak berbeda, jadi pilih berdasarkan ukuran di tabel.</p>`, { labelledBy: "sg-title" });
}

/* Product card */
/** Price block. With a size: that size's price; without: "Mulai" + lowest price over the product's sizes. */
function priceHTML(p, { large = false, size = null } = {}) {
  const onSale = p.status === "sale" && p.discountPct > 0;
  const smallest = SIZES.find(s => p.sizes.includes(s));
  const s = size || smallest;
  const unit = Products.unitPrice(p, s);
  return `<div class="price${large ? " price-lg" : ""}">
      ${size ? "" : `<span class="muted small">Mulai</span>`}
      <span class="price-now">${formatRupiah(unit)}</span>
      ${onSale ? `<s class="price-old">${formatRupiah(Products.basePrice(s))}</s>` : ""}
    </div>`;
}

function statusBadge(p) {
  if (p.status === "sold") return `<span class="tag tag-sold">Habis</span>`;
  if (p.status === "sale") {
    const pct = Number(p.discountPct) || 0;
    return `<span class="tag tag-sale">Diskon${pct > 0 ? " -" + pct + "%" : ""}</span>`;
  }
  return "";
}

function wishButton(p, extraClass = "") {
  const on = Wishlist.has(p.id);
  return `<button type="button" class="wish-btn ${extraClass}${on ? " on" : ""}" data-wish="${p.id}" aria-pressed="${on}" aria-label="${(on ? "Hapus dari wishlist" : "Tambah ke wishlist")}">
    <i class="bx ${on ? "bxs-heart" : "bx-heart"}" aria-hidden="true"></i></button>`;
}

function productCard(p) {
  const img = asset(p.images && p.images[0]);
  const url = pageUrl(`product.html?id=${encodeURIComponent(p.id)}`);
  return `<article class="card${p.status === "sold" ? " is-sold" : ""}">
    <div class="card-media">
      <img src="${escapeHTML(img)}" alt="${escapeHTML(p.name)}" loading="lazy" width="400" height="533" data-fallback>
      <div class="card-tags">${statusBadge(p)}</div>
      ${wishButton(p)}
    </div>
    <div class="card-body">
      <p class="card-meta">${LABELS.category[p.category]} · ${LABELS.gender[p.gender]}</p>
      <h3 class="card-title"><a href="${url}" class="stretched">${escapeHTML(p.name)}</a></h3>
      ${priceHTML(p)}
      <div class="card-sizes" aria-label="Ukuran tersedia">${p.sizes.map(s => `<span>${s}</span>`).join("")}</div>
      <div class="card-actions">
        <a href="${url}" class="btn btn-sm btn-outline">Lihat detail</a>
        <a href="${WA.link(WA.askMessage(p))}" target="_blank" rel="noopener" class="btn btn-sm btn-wa" aria-label="Tanya via WhatsApp: ${escapeHTML(p.name)}"><i class="bx bxl-whatsapp" aria-hidden="true"></i></a>
      </div>
    </div>
  </article>`;
}

/* Empty and error states */
function emptyState(icon, title, text, actionHTML = "") {
  return `<div class="empty-state">
    <div class="empty-icon"><i class="bx ${icon}" aria-hidden="true"></i></div>
    <h2>${title}</h2>
    <p>${text}</p>
    ${actionHTML}
  </div>`;
}

/** Replaces a container (element or jQuery object) with the "failed to load" message. */
function errorState(container) {
  $(container).html(`<div class="empty-state error-state" role="alert">
    <div class="empty-icon"><i class="bx bx-error-circle" aria-hidden="true"></i></div>
    <h2>Produk gagal dimuat</h2>
    <p>Terjadi masalah saat memuat data produk. Coba muat ulang halaman.</p>
    <button type="button" class="btn btn-primary" data-reload><i class="bx bx-refresh" aria-hidden="true"></i> Coba lagi</button>
  </div>`);
}
$(document).on("click", "[data-reload]", () => location.reload());

/* Form validation display (jQuery Validation Plugin) */
/** Shared options: errors show in each field's own .error message, and the field gets the .invalid style. */
const FIELD_VALIDATION = {
  focusInvalid: false,
  showErrors(errorMap) {
    this.currentElements.each((_, el) => {
      const message = errorMap[el.name];
      const $field = $(el).closest(".field");
      $field.toggleClass("invalid", Boolean(message));
      $(el).attr("aria-invalid", message ? "true" : "false");
      if (message) $field.find(".error > span").text(message);
    });
  }
};
if ($.validator) {
  $.extend($.validator.messages, { required: "Wajib diisi" });
}

/* Image fallback: replaces broken product photos with a placeholder.
   Image "error" events do not bubble and jQuery cannot listen in the capture phase,
   so this one listener stays native. */
document.addEventListener("error", e => {
  const img = e.target;
  if (img.tagName === "IMG" && img.hasAttribute("data-fallback") && !img.dataset.failed) {
    img.dataset.failed = "1";
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect width="300" height="400" fill="#f0e2d0"/><text x="150" y="205" font-family="sans-serif" font-size="18" fill="#7d6352" text-anchor="middle">Gambar tidak tersedia</text></svg>`);
  }
}, true);

/* Wishlist heart buttons anywhere on the page */
$(document).on("click", "[data-wish]", function (e) {
  e.preventDefault();
  const id = $(this).attr("data-wish");
  const added = Wishlist.toggle(id);
  $(`[data-wish="${id}"]`)
    .toggleClass("on", added)
    .attr({ "aria-pressed": String(added), "aria-label": added ? "Hapus dari wishlist" : "Tambah ke wishlist" })
    .find("i").attr("class", `bx ${added ? "bxs-heart" : "bx-heart"}`);
  toast((added ? "Disimpan ke wishlist" : "Dihapus dari wishlist"), added ? "bxs-heart" : "bx-heart");
});

/* Start-up */
function initLayout() {
  renderHeader();
  renderFooter();
  if (PAGE !== "admin") renderBottomNav();
  renderFloatingWA();
  updateBadges();
}

$(document).on("cartchange wishlistchange", updateBadges);
$(window).on("storage", updateBadges); // sync across tabs

initLayout();
