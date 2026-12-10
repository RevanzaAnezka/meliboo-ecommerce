/* =========================================================
   MELIBOO — Wishlist page
   ========================================================= */

function renderWishlist() {
  const grid = document.getElementById("wish-grid");
  let items;
  try {
    const products = Products.all();
    items = Wishlist.ids().map(id => products.find(p => p.id === id)).filter(Boolean);
  } catch (e) {
    console.error(e);
    errorState(grid);
    return;
  }
  document.getElementById("wish-count").textContent = items.length ? `${items.length} produk` : "";
  grid.innerHTML = items.length
    ? items.map(productCard).join("")
    : emptyState("bx-heart", "Wishlist masih kosong", "Tekan ikon hati pada produk untuk menyimpannya di sini.",
        `<a href="${pageUrl("catalog.html")}" class="btn btn-primary"><i class="bx bx-grid-alt" aria-hidden="true"></i> Lihat Katalog</a>`);
}

renderWishlist();
document.addEventListener("wishlistchange", renderWishlist);
