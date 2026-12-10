/* =========================================================
   MELIBOO — Home page
   ========================================================= */

function renderHome() {
  document.getElementById("hero-wa").href = WA.link(WA.generalMessage());
  document.getElementById("ws-wa").href = WA.link("Halo Meliboo, saya mau tanya harga per lusin untuk dijual kembali.");
  document.getElementById("home-address").textContent = STORE.address;
  document.getElementById("home-open").innerHTML = openStatusHTML();

  // Age tiles
  document.getElementById("age-chips").innerHTML = SIZE_GUIDE.map(r => `
    <a class="age-tile" href="${pageUrl(`catalog.html?size=${r.size}`)}" aria-label="Ukuran ${r.size}, usia ${r.age.replace("–", " sampai ")} tahun">
      <strong>${r.age}<small>tahun</small></strong>
      <span>Ukuran ${r.size} · ${formatRupiah(r.price)}</span>
      <span class="age-go" aria-hidden="true"><i class="bx bx-right-arrow-alt"></i></span>
    </a>`).join("");

  const grid = document.getElementById("featured-grid");
  let products;
  try {
    products = Products.all();
  } catch (e) {
    console.error(e);
    errorState(grid);
    return;
  }

  // Hero images: first two featured products with photos
  const heroPics = products.filter(p => p.images && p.images[0] && p.status !== "sold").slice(0, 2);
  document.getElementById("hero-visual").innerHTML = heroPics
    .map(p => `<div class="hero-frame"><img src="${escapeHTML(asset(p.images[0]))}" alt="" width="300" height="400" data-fallback></div>`).join("");

  // Category cards — use the first product photo in each category
  document.getElementById("cat-grid").innerHTML = CATEGORIES.map(c => {
    const items = products.filter(p => p.category === c.id);
    const pic = items.find(p => p.images && p.images[0]);
    return `<a class="cat-card" href="${pageUrl(`catalog.html?category=${c.id}`)}">
      ${pic ? `<img src="${escapeHTML(asset(pic.images[0]))}" alt="" loading="lazy" data-fallback>` : ""}
      <span><i class="bx ${c.icon}" aria-hidden="true"></i><span>${LABELS.category[c.id]}<small>${items.length} produk</small></span></span>
    </a>`;
  }).join("");

  // Featured products (fallback: newest)
  let featured = products.filter(p => p.featured);
  if (featured.length < 8) featured = featured.concat(products.filter(p => !p.featured && p.status !== "sold")).slice(0, 8);
  grid.innerHTML = featured.length
    ? featured.slice(0, 8).map(productCard).join("")
    : emptyState("bx-closet", "Produk tidak ditemukan", "Coba kata kunci lain atau reset filter.");
}

renderHome();
