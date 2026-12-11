/* Wishlist page: products saved with the heart button on this device. */

function renderWishlist() {
  const $grid = $("#wish-grid");
  let items;
  try {
    const products = Products.all();
    items = Wishlist.ids().map(id => products.find(p => p.id === id)).filter(Boolean);
  } catch (e) {
    console.error(e);
    errorState($grid);
    return;
  }
  $("#wish-count").text(items.length ? `${items.length} produk` : "");
  $grid.html(items.length
    ? items.map(productCard).join("")
    : emptyState("bx-heart", "Wishlist masih kosong", "Tekan ikon hati pada produk untuk menyimpannya di sini.",
        `<a href="${pageUrl("catalog.html")}" class="btn btn-primary">Lihat katalog</a>`));
}

$(renderWishlist);
$(document).on("wishlistchange", renderWishlist);
