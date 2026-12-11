/* Cart and guest checkout, sent as a pre-filled WhatsApp message.
   Customer details only build that message and the prototype order log on this device. */

const $root = $("#cart-root");
let built = false;

function cartItemHTML(l) {
  const p = l.product;
  const url = pageUrl(`product.html?id=${encodeURIComponent(p.id)}`);
  const key = `${p.id}|${l.size}`;
  const soldNote = p.status === "sold" ? `<p class="ci-note ci-note-sold"><i class="bx bx-error-circle" aria-hidden="true"></i>Stok habis</p>` : "";

  return `<li class="cart-item">
    <a href="${url}" tabindex="-1" aria-hidden="true"><img src="${escapeHTML(asset(p.images && p.images[0]))}" alt="" width="84" height="112" data-fallback></a>
    <div>
      <div class="ci-top">
        <div>
          <h3><a href="${url}">${escapeHTML(p.name)}</a></h3>
          <p class="ci-meta">Ukuran: ${sizeLabel(l.size)}</p>
        </div>
        <button type="button" class="icon-btn ci-remove" data-remove="${key}" aria-label="Hapus: ${escapeHTML(p.name)} ${l.size}"><i class="bx bx-trash" aria-hidden="true"></i></button>
      </div>
      <div class="ci-bottom">
        <div class="qty qty-sm" role="group" aria-label="Jumlah">
          <button type="button" data-dec="${key}" aria-label="Kurangi jumlah"><i class="bx bx-minus" aria-hidden="true"></i></button>
          <input type="number" value="${l.qty}" min="1" max="999" inputmode="numeric" data-qty="${key}" aria-label="Jumlah">
          <button type="button" data-inc="${key}" aria-label="Tambah jumlah"><i class="bx bx-plus" aria-hidden="true"></i></button>
        </div>
        <div class="ci-price">${formatRupiah(l.lineTotal)}<small>${l.qty} × ${formatRupiah(l.unit)}</small></div>
      </div>
      ${soldNote}
    </div>
  </li>`;
}

function shippingOptions(selected) {
  return `<option value="">Pilih pengiriman</option>` + Object.keys(LABELS.shippingGroup).map(g =>
    `<optgroup label="${LABELS.shippingGroup[g]}">${STORE.shipping.filter(s => s.group === g)
      .map(s => `<option value="${s.id}" ${selected === s.id ? "selected" : ""}>${escapeHTML(s.name)}</option>`).join("")}</optgroup>`).join("");
}
function paymentOptions(selected) {
  return `<option value="">Pilih metode pembayaran</option>` + STORE.payments
    .map(p => `<option value="${p.id}" ${selected === p.id ? "selected" : ""}>${escapeHTML(p.name)}</option>`).join("");
}

/* Build the static layout once (so typed form values survive re-renders) */
function buildLayout() {
  $root.html(`
    <div class="cart-layout">
      <section aria-labelledby="items-title">
        <h2 id="items-title" class="visually-hidden">Keranjang</h2>
        <ul class="cart-list" id="cart-list"></ul>
        <a href="${pageUrl(`catalog.html`)}" class="btn btn-ghost continue-link"><i class="bx bx-left-arrow-alt" aria-hidden="true"></i> <span>Lanjut belanja</span></a>
      </section>

      <div class="summary-wrap">
        <div class="summary" id="summary" aria-live="polite"></div>

        <form class="summary checkout-form" id="checkout-form" novalidate aria-labelledby="co-title">
          <h2 id="co-title">Data pemesan</h2>
          <p class="muted small">Tanpa login. Data hanya dipakai untuk membuat pesan WhatsApp.</p>
          <div class="form-alert" id="form-alert" role="alert" hidden><i class="bx bx-error-circle" aria-hidden="true"></i><span>Mohon lengkapi data yang ditandai</span></div>

          <div class="field">
            <label for="c-name"><span>Nama lengkap</span> <span class="req" aria-hidden="true">*</span></label>
            <input type="text" id="c-name" name="name" autocomplete="name" required maxlength="80">
            <span class="error" id="c-name-err"><i class="bx bx-error-circle" aria-hidden="true"></i><span>Wajib diisi</span></span>
          </div>
          <div class="field">
            <label for="c-phone"><span>Nomor WhatsApp</span> <span class="req" aria-hidden="true">*</span></label>
            <input type="tel" id="c-phone" name="phone" autocomplete="tel" inputmode="tel" required maxlength="20" aria-describedby="c-phone-hint">
            <span class="hint" id="c-phone-hint">Contoh: 0812 3456 7890</span>
            <span class="error" id="c-phone-err"><i class="bx bx-error-circle" aria-hidden="true"></i><span>Nomor WhatsApp tidak valid</span></span>
          </div>
          <div class="field">
            <label for="c-shipping"><span>Pengiriman</span> <span class="req" aria-hidden="true">*</span></label>
            <select id="c-shipping" name="shipping" required></select>
            <span class="error"><i class="bx bx-error-circle" aria-hidden="true"></i><span>Wajib diisi</span></span>
          </div>
          <div class="field">
            <label for="c-address"><span>Alamat lengkap</span> <span class="req" aria-hidden="true" id="addr-req">*</span></label>
            <textarea id="c-address" name="address" autocomplete="street-address" maxlength="300" aria-describedby="c-address-hint" rows="3"></textarea>
            <span class="hint" id="c-address-hint">Jalan, no. rumah, RT/RW, kelurahan, kecamatan</span>
            <span class="error"><i class="bx bx-error-circle" aria-hidden="true"></i><span>Wajib diisi</span></span>
          </div>
          <div class="form-row">
            <div class="field">
              <label for="c-city"><span>Kota / Kabupaten</span> <span class="req" aria-hidden="true" id="city-req">*</span></label>
              <input type="text" id="c-city" name="city" autocomplete="address-level2" maxlength="60">
              <span class="error"><i class="bx bx-error-circle" aria-hidden="true"></i><span>Wajib diisi</span></span>
            </div>
            <div class="field">
              <label for="c-postal">Kode pos</label>
              <input type="text" id="c-postal" name="postal" autocomplete="postal-code" inputmode="numeric" maxlength="5">
              <span class="error"><i class="bx bx-error-circle" aria-hidden="true"></i><span>Kode pos harus 5 angka</span></span>
            </div>
          </div>
          <div class="field">
            <label for="c-payment"><span>Metode pembayaran</span> <span class="req" aria-hidden="true">*</span></label>
            <select id="c-payment" name="payment" required></select>
            <span class="hint" id="pay-detail"></span>
            <span class="error" id="c-payment-err"><i class="bx bx-error-circle" aria-hidden="true"></i><span id="c-payment-msg">Wajib diisi</span></span>
          </div>
          <div class="field">
            <label for="c-notes">Catatan (opsional)</label>
            <textarea id="c-notes" name="notes" maxlength="300" rows="2" placeholder="Mis. minta warna lain, kirim sore, dll."></textarea>
          </div>

          <button type="submit" class="btn btn-wa btn-block"><i class="bx bxl-whatsapp" aria-hidden="true"></i> <span>Kirim pesanan via WhatsApp</span></button>
          <p class="note"><i class="bx bx-lock-alt" aria-hidden="true"></i><span>Data Anda tidak disimpan di server. Pesanan dikirim langsung ke WhatsApp Meliboo.</span></p>
        </form>
      </div>
    </div>`);
  built = true;
  fillSelects();
  bindForm();
}

function fillSelects() {
  const $shipping = $("#c-shipping"), $payment = $("#c-payment");
  $shipping.html(shippingOptions($shipping.val()));
  $payment.html(paymentOptions($payment.val()));
  updatePickupState();
  updatePayDetail();
}

function isPickup() { return $("#c-shipping").val() === "pickup"; }

function updatePickupState() {
  const pickup = isPickup();
  $("#addr-req, #city-req").prop("hidden", pickup);
  $("#c-address-hint").text(pickup ? "Alamat tidak wajib untuk ambil di toko" : "Jalan, no. rumah, RT/RW, kelurahan, kecamatan");
}
function updatePayDetail() {
  const pay = STORE.payments.find(x => x.id === $("#c-payment").val());
  $("#pay-detail").text(pay ? pay.detail : "");
}

/* Cart list and summary */
function render() {
  let summary;
  try {
    summary = Cart.summary();
  } catch (e) {
    console.error(e);
    built = false;
    errorState($root);
    return;
  }

  $("#clear-cart").prop("hidden", summary.lines.length === 0);

  if (!summary.lines.length) {
    built = false;
    $root.html(emptyState("bx-shopping-bag", "Keranjang masih kosong", "Yuk pilih baju lucu untuk si kecil!",
      `<a href="${pageUrl(`catalog.html`)}" class="btn btn-primary">Lihat katalog</a>`));
    return;
  }
  if (!built) buildLayout();

  $("#cart-list").html(summary.lines.map(cartItemHTML).join(""));
  $("#summary").html(`
    <div class="summary-row"><span>Subtotal (${summary.count} item)</span><strong>${formatRupiah(summary.total + summary.savings)}</strong></div>
    ${summary.savings > 0 ? `<div class="summary-row save"><span><i class="bx bx-purchase-tag" aria-hidden="true"></i> Hemat</span><span>−${formatRupiah(summary.savings)}</span></div>` : ""}
    <div class="summary-row total"><span>Total</span><span>${formatRupiah(summary.total)}</span></div>
    <p class="note"><i class="bx bx-info-circle" aria-hidden="true"></i>Belum termasuk ongkir. Ongkir dikonfirmasi admin lewat WhatsApp.</p>`);
}

/* Cart item buttons and quantity inputs (delegated) */
$root.on("click", "[data-remove], [data-inc], [data-dec]", function () {
  const $btn = $(this);
  const action = $btn.is("[data-remove]") ? "remove" : $btn.is("[data-inc]") ? "inc" : "dec";
  const key = $btn.attr(`data-${action}`);
  const [id, size] = key.split("|");
  const item = Cart.items().find(i => i.id === id && i.size === size);
  if (!item) return;
  if (action === "remove") { Cart.remove(id, size); toast("Dihapus dari keranjang", "bx-trash"); }
  else if (action === "inc") Cart.setQty(id, size, item.qty + 1);
  else if (item.qty > 1) Cart.setQty(id, size, item.qty - 1);
  else { Cart.remove(id, size); toast("Dihapus dari keranjang", "bx-trash"); }
  render();
  // keep focus on the same control for keyboard users
  if (action !== "remove") $root.find(`[data-${action}="${key}"]`).trigger("focus");
});
$root.on("change", "[data-qty]", function () {
  const [id, size] = $(this).attr("data-qty").split("|");
  Cart.setQty(id, size, Math.max(0, parseInt($(this).val(), 10) || 0));
  render();
});

$("#clear-cart").on("click", () => {
  if (confirm("Kosongkan semua isi keranjang?")) { Cart.clear(); render(); }
});

/* Checkout validation (jQuery Validation Plugin) */
$.validator.addMethod("waNumber", value => WA.isValidNumber(value), "Nomor WhatsApp tidak valid");
$.validator.addMethod("postalCode", function (value, element) {
  return this.optional(element) || /^\d{5}$/.test(value);
}, "Kode pos harus 5 angka");
// Cash is only possible when picking up at the store
$.validator.addMethod("cashOnlyPickup", value => !(value === "cash" && !isPickup()),
  () => STORE.payments.find(p => p.id === "cash").detail);

function bindForm() {
  const $form = $("#checkout-form");
  const notPickup = () => !isPickup();

  const validator = $form.validate({
    ...FIELD_VALIDATION,
    normalizer: value => String(value).trim(),
    rules: {
      name: { required: true },
      phone: { required: true, waNumber: true },
      shipping: { required: true },
      address: { required: { depends: notPickup } },
      city: { required: { depends: notPickup } },
      postal: { postalCode: true },
      payment: { required: true, cashOnlyPickup: true }
    },
    messages: {
      phone: { required: "Nomor WhatsApp tidak valid" }
    },
    invalidHandler(event, v) {
      $("#form-alert").prop("hidden", false);
      if (v.errorList.length) v.errorList[0].element.focus();
    },
    submitHandler() {
      $("#form-alert").prop("hidden", true);
      sendOrder();
    }
  });

  // Re-check fields whose rules depend on the shipping choice
  const recheckIfInvalid = (...selectors) => selectors.forEach(sel => {
    if ($(sel).closest(".field").hasClass("invalid")) validator.element(sel);
  });
  $("#c-shipping").on("change", () => { updatePickupState(); recheckIfInvalid("#c-shipping", "#c-address", "#c-city", "#c-payment"); });
  $("#c-payment").on("change", () => { updatePayDetail(); recheckIfInvalid("#c-payment"); });
}

function sendOrder() {
  const summary = Cart.summary();
  const ship = STORE.shipping.find(s => s.id === $("#c-shipping").val());
  const pay = STORE.payments.find(p => p.id === $("#c-payment").val());
  const value = sel => $(sel).val().trim();
  const customer = {
    name: value("#c-name"),
    phone: value("#c-phone"),
    address: value("#c-address"),
    city: value("#c-city"),
    postal: value("#c-postal"),
    shippingName: ship.name,
    paymentName: pay.name,
    notes: value("#c-notes")
  };
  const orderId = Orders.newId();
  const message = WA.orderMessage(orderId, summary, customer);

  // Prototype order log for the admin page (this device only)
  Orders.add({
    id: orderId,
    date: new Date().toISOString(),
    status: "new",
    customer,
    lines: summary.lines.map(l => ({ id: l.product.id, name: l.product.name, size: l.size, qty: l.qty, unit: l.unit })),
    total: summary.total
  });

  window.open(WA.link(message), "_blank", "noopener");
  showSentDialog(orderId, message);
}

function showSentDialog(orderId, message) {
  const $modal = openModal(`
    <div class="sent-dialog">
      <div class="sent-icon"><i class="bx bxl-whatsapp" aria-hidden="true"></i></div>
      <h2 id="sent-title" class="modal-title">Lanjutkan di WhatsApp</h2>
      <p class="muted">Pesanan ${orderId} sudah disiapkan di WhatsApp. Tekan "Kirim" di WhatsApp, lalu admin akan membalas dengan total ongkir dan cara bayar.</p>
      <div class="sent-actions">
        <button type="button" class="btn btn-primary" id="sent-clear"><i class="bx bx-check" aria-hidden="true"></i>Sudah terkirim, kosongkan keranjang</button>
        <a class="btn btn-wa" href="${WA.link(message)}" target="_blank" rel="noopener"><i class="bx bx-redo" aria-hidden="true"></i>Buka WhatsApp lagi</a>
        <button type="button" class="btn btn-ghost" id="sent-keep">Tetap simpan keranjang</button>
      </div>
    </div>`, { labelledBy: "sent-title" });
  $modal.find("#sent-clear").on("click", () => {
    Cart.clear();
    closeModal();
    location.href = pageUrl("index.html");
  });
  $modal.find("#sent-keep").on("click", closeModal);
}

$(render);
$(window).on("storage", render);
