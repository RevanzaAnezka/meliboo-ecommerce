/* Home page: WhatsApp links, store status, age tiles, category cards, featured products. */

function renderHome() {
  $("#hero-wa").attr("href", WA.link(WA.generalMessage()));
  $("#ws-wa").attr("href", WA.link("Halo Meliboo, saya mau tanya harga per lusin untuk dijual kembali."));
  $("#home-address").text(STORE.address);
  $("#home-open").html(openStatusHTML());

  $("#age-chips").html(SIZE_GUIDE.map(r => `
    <a class="age-tile" href="${pageUrl(`catalog.html?size=${r.size}`)}" aria-label="Ukuran ${r.size}, usia ${r.age.replace("–", " sampai ")} tahun">
      <strong>${r.age}<small>tahun</small></strong>
      <span>Ukuran ${r.size} · ${formatRupiah(r.price)}</span>
    </a>`).join(""));

  const $grid = $("#featured-grid");
  let products;
  try {
    products = Products.all();
  } catch (e) {
    console.error(e);
    errorState($grid);
    return;
  }

  // Each category card uses the first product photo in that category
  $("#cat-grid").html(CATEGORIES.map(c => {
    const items = products.filter(p => p.category === c.id);
    const pic = items.find(p => p.images && p.images[0]);
    return `<a class="cat-card" href="${pageUrl(`catalog.html?category=${c.id}`)}">
      ${pic ? `<img src="${escapeHTML(asset(pic.images[0]))}" alt="" width="400" height="500" loading="lazy" data-fallback>` : ""}
      <span><i class="bx ${c.icon}" aria-hidden="true"></i><span>${LABELS.category[c.id]}<small>${items.length} produk</small></span></span>
    </a>`;
  }).join(""));

  // Featured products first, topped up with other available products to fill 8 slots
  let featured = products.filter(p => p.featured);
  if (featured.length < 8) featured = featured.concat(products.filter(p => !p.featured && p.status !== "sold")).slice(0, 8);
  $grid.html(featured.length
    ? featured.slice(0, 8).map(productCard).join("")
    : emptyState("bx-closet", "Belum ada produk", "Produk akan tampil di sini setelah ditambahkan admin."));
}

$(renderHome);
