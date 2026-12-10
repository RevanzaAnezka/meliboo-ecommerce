/* =========================================================
   MELIBOO — Shared UI: header, footer, bottom nav, cards,
   toasts, modal, language toggle, error states
   ========================================================= */

const PAGE = document.body.dataset.page || "";

/* ---------- Header ---------- */
function brandHTML() {
  return `<span class="brand-mark"><img src="${asset("assets/images/logo-transparent.png")}" alt="" width="78" height="78"></span>
        <span class="brand-text">
          <strong>${STORE.name.toLowerCase()}</strong>
          <small data-brand-tagline>${STORE.tagline}</small>
        </span>`;
}

function renderHeader() {
  const el = document.getElementById("site-header");
  if (!el) return;
  const link = (href, label, page) =>
    `<a href="${pageUrl(href)}" class="nav-link${PAGE === page ? " active" : ""}"${PAGE === page ? ' aria-current="page"' : ""}>${label}</a>`;

  el.className = "site-header";
  el.innerHTML = `
    <a class="skip-link" href="#main">Langsung ke konten</a>
    <div class="topbar">
      <div class="container topbar-inner">
        <span><i class="bx bx-package" aria-hidden="true"></i> Harga mulai Rp19.000 per set</span>
        <span><i class="bx bxl-whatsapp" aria-hidden="true"></i> Pesan mudah lewat WhatsApp</span>
        <span><i class="bx bx-store-alt" aria-hidden="true"></i> Toko di Cipulir Mall, Jakarta</span>
      </div>
    </div>
    <div class="header-main">
      <div class="container header-inner">
        <a href="${pageUrl(`index.html`)}" class="brand" aria-label="${STORE.name} – ${STORE.tagline}">
          ${brandHTML()}
        </a>
        <nav class="main-nav" aria-label="Main">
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
    </div>`;
}

/* ---------- Bottom navigation (mobile, one-handed use) ---------- */
function renderBottomNav() {
  const nav = document.createElement("nav");
  nav.className = "bottom-nav";
  nav.setAttribute("aria-label", "Mobile");
  const item = (href, icon, iconActive, label, page, badge = "") =>
    `<a href="${pageUrl(href)}" class="${PAGE === page ? "active" : ""}"${PAGE === page ? ' aria-current="page"' : ""}>
       <span class="bn-icon"><i class="bx ${PAGE === page ? iconActive : icon}" aria-hidden="true"></i>${badge}</span>
       <span>${label}</span>
     </a>`;
  nav.innerHTML =
    item("index.html", "bx-home-alt", "bxs-home", "Beranda", "home") +
    item("catalog.html", "bx-grid-alt", "bxs-grid-alt", "Katalog", "catalog") +
    item("wishlist.html", "bx-heart", "bxs-heart", "Wishlist", "wishlist", '<span class="badge" data-wish-count hidden></span>') +
    item("cart.html", "bx-shopping-bag", "bxs-shopping-bag", "Keranjang", "cart", '<span class="badge" data-cart-count hidden></span>') +
    item("about.html", "bx-store-alt", "bxs-store-alt", "Info Toko", "about");
  document.body.appendChild(nav);
}

/* ---------- Floating WhatsApp button ---------- */
function renderFloatingWA() {
  if (PAGE === "admin" || PAGE === "cart") return;
  const a = document.createElement("a");
  a.className = "wa-float";
  a.target = "_blank";
  a.rel = "noopener";
  a.innerHTML = '<i class="bx bxl-whatsapp" aria-hidden="true"></i>';
  a.href = WA.link(WA.generalMessage());
  a.setAttribute("aria-label", "Chat WhatsApp");
  document.body.appendChild(a);
}

/* ---------- Footer ---------- */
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
  const el = document.getElementById("site-footer");
  if (!el) return;
  el.className = "site-footer";
  el.innerHTML = `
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
          <li><a href="${pageUrl(`admin.html`)}">Admin</a></li>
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
      <span>Prototipe proyek HCI — Kelompok 3</span>
    </div>`;
}

/* ---------- Badges ---------- */
function updateBadges() {
  let cart = 0, wish = 0;
  try { cart = Cart.count(); wish = Wishlist.count(); } catch (e) { /* ignore */ }
  document.querySelectorAll("[data-cart-count]").forEach(b => { b.textContent = cart > 99 ? "99+" : cart; b.hidden = cart === 0; });
  document.querySelectorAll("[data-wish-count]").forEach(b => { b.textContent = wish; b.hidden = wish === 0; });
}

/* ---------- Toast (announced to screen readers) ---------- */
let toastTimer;
function toast(message, icon = "bx-check-circle") {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.className = "toast";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    document.body.appendChild(el);
  }
  el.innerHTML = `<i class="bx ${icon}" aria-hidden="true"></i><span>${escapeHTML(message)}</span>`;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

/* ---------- Modal ---------- */
function openModal(html, { labelledBy } = {}) {
  closeModal();
  const lastFocus = document.activeElement;
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.innerHTML = `<div class="modal" role="dialog" aria-modal="true" ${labelledBy ? `aria-labelledby="${labelledBy}"` : ""}>
      <button type="button" class="icon-btn modal-close" aria-label="Close"><i class="bx bx-x" aria-hidden="true"></i></button>
      ${html}
    </div>`;
  document.body.appendChild(overlay);
  document.body.classList.add("no-scroll");
  const close = () => { closeModal(); lastFocus && lastFocus.focus(); };
  overlay.addEventListener("click", e => { if (e.target === overlay) close(); });
  overlay.querySelector(".modal-close").addEventListener("click", close);
  overlay._onKey = e => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", overlay._onKey);
  requestAnimationFrame(() => {
    overlay.classList.add("show");
    overlay.querySelector(".modal-close").focus();
  });
  return overlay;
}
function closeModal() {
  document.querySelectorAll(".modal-overlay").forEach(o => {
    document.removeEventListener("keydown", o._onKey);
    o.remove();
  });
  document.body.classList.remove("no-scroll");
}

/* ---------- Size guide modal ---------- */
function openSizeGuide() {
  const cm = n => String(n).replace(".", ",");
  const rows = SIZE_GUIDE.map(r => `<tr><th scope="row">${r.size}</th><td>${r.age}</td><td>${cm(r.shirtLength)}</td><td>${cm(r.chest)}</td><td>${cm(r.pantsLength)}</td><td>${formatRupiah(r.price)}</td><td>${formatRupiah(r.dozenPrice)}</td></tr>`).join("");
  openModal(`
    <h2 id="sg-title" class="modal-title"><i class="bx bx-ruler" aria-hidden="true"></i> Panduan Ukuran</h2>
    <div class="table-wrap">
      <table class="size-table">
        <thead><tr><th scope="col">Ukuran</th><th scope="col">Estimasi usia (th)</th><th scope="col">Panjang baju</th><th scope="col">Lebar dada</th><th scope="col">Panjang celana</th><th scope="col">Harga / set</th><th scope="col">Harga / lusin</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <p class="muted small"><i class="bx bx-info-circle" aria-hidden="true"></i> Ukuran dalam cm, dapat berbeda ±1–2 cm karena proses produksi. Usia hanya estimasi — setiap anak berbeda, berpatokan pada ukuran yang tersedia.</p>`, { labelledBy: "sg-title" });
}

/* ---------- Product card ---------- */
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

/* ---------- Empty & error states ---------- */
function emptyState(icon, title, text, actionHTML = "") {
  return `<div class="empty-state">
    <div class="empty-icon"><i class="bx ${icon}" aria-hidden="true"></i></div>
    <h2>${title}</h2>
    <p>${text}</p>
    ${actionHTML}
  </div>`;
}

function errorState(container) {
  container.innerHTML = `<div class="empty-state error-state" role="alert">
    <div class="empty-icon"><i class="bx bx-error-circle" aria-hidden="true"></i></div>
    <h2>Produk gagal dimuat</h2>
    <p>Terjadi masalah saat memuat data produk. Coba muat ulang halaman.</p>
    <button type="button" class="btn btn-primary" onclick="location.reload()"><i class="bx bx-refresh" aria-hidden="true"></i> Coba lagi</button>
  </div>`;
}

/* Image fallback: replaces broken product photos with a placeholder */
document.addEventListener("error", e => {
  const img = e.target;
  if (img.tagName === "IMG" && img.hasAttribute("data-fallback") && !img.dataset.failed) {
    img.dataset.failed = "1";
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect width="300" height="400" fill="#f0e2d0"/><text x="150" y="205" font-family="sans-serif" font-size="18" fill="#7d6352" text-anchor="middle">Gambar tidak tersedia</text></svg>`);
  }
}, true);

/* Wishlist heart buttons anywhere on the page */
document.addEventListener("click", e => {
  const btn = e.target.closest("[data-wish]");
  if (!btn) return;
  e.preventDefault();
  const added = Wishlist.toggle(btn.dataset.wish);
  document.querySelectorAll(`[data-wish="${btn.dataset.wish}"]`).forEach(b => {
    b.classList.toggle("on", added);
    b.setAttribute("aria-pressed", added);
    b.setAttribute("aria-label", (added ? "Hapus dari wishlist" : "Tambah ke wishlist"));
    b.querySelector("i").className = `bx ${added ? "bxs-heart" : "bx-heart"}`;
  });
  toast((added ? "Disimpan ke wishlist" : "Dihapus dari wishlist"), added ? "bxs-heart" : "bx-heart");
});

/* ---------- Boot ---------- */
function initLayout() {
  renderHeader();
  renderFooter();
  if (PAGE !== "admin") renderBottomNav();
  renderFloatingWA();
  updateBadges();
}

document.addEventListener("cartchange", updateBadges);
document.addEventListener("wishlistchange", updateBadges);
window.addEventListener("storage", updateBadges); // sync across tabs

initLayout();
