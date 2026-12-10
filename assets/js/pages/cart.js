/* =========================================================
   MELIBOO — Cart & guest checkout → pre-filled WhatsApp message
   Customer details are NOT stored in the browser; they are only
   used to build the WhatsApp message (and the order log for the
   admin prototype, on this device only).
   ========================================================= */

const $ = id => document.getElementById(id);
const root = $("cart-root");
let built = false;

function cartItemHTML(l) {
  const p = l.product;
  const url = pageUrl(`product.html?id=${encodeURIComponent(p.id)}`);
  const key = `${p.id}|${l.size}`;
  const note = "";
  const soldNote = p.status === "sold" ? `<p class="ci-note" style="color:var(--danger)"><i class="bx bx-error-circle" aria-hidden="true"></i>Stok habis</p>` : "";

  return `<li class="cart-item">
    <a href="${url}" tabindex="-1" aria-hidden="true"><img src="${escapeHTML(asset(p.images && p.images[0]))}" alt="" width="84" height="112" data-fallback></a>
    <div>
      <div style="display:flex;justify-content:space-between;gap:6px">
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
      ${note}${soldNote}
    </div>
  </li>`;
}

function shippingOptions(selected) {
  return `<option value="">— Pilih —</option>` + Object.keys(LABELS.shippingGroup).map(g =>
    `<optgroup label="${LABELS.shippingGroup[g]}">${STORE.shipping.filter(s => s.group === g)
      .map(s => `<option value="${s.id}" ${selected === s.id ? "selected" : ""}>${escapeHTML(s.name)}</option>`).join("")}</optgroup>`).join("");
}
function paymentOptions(selected) {
  return `<option value="">— Pilih —</option>` + STORE.payments
    .map(p => `<option value="${p.id}" ${selected === p.id ? "selected" : ""}>${escapeHTML(p.name)}</option>`).join("");
}

/* Build the static layout once (so typed form values survive re-renders) */
function buildLayout() {
  root.innerHTML = `
    <div class="cart-layout">
      <section aria-labelledby="items-title">
        <h2 id="items-title" class="visually-hidden">Keranjang</h2>
        <ul class="cart-list" id="cart-list"></ul>
        <a href="${pageUrl(`catalog.html`)}" class="btn btn-ghost" style="margin-top:8px"><i class="bx bx-left-arrow-alt" aria-hidden="true"></i> <span>Lanjut belanja</span></a>
      </section>

      <div class="summary-wrap">
        <div class="summary" id="summary" aria-live="polite"></div>

        <form class="summary" id="checkout-form" novalidate style="margin-top:16px" aria-labelledby="co-title">
          <h2 id="co-title" style="font-size:1.2rem"><i class="bx bx-user" aria-hidden="true"></i> <span>Data Pemesan</span></h2>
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
    </div>`;
  built = true;
  fillSelects();
  bindForm();
}

function fillSelects() {
  const s = $("c-shipping"), p = $("c-payment");
  const sv = s.value, pv = p.value;
  s.innerHTML = shippingOptions(sv);
  p.innerHTML = paymentOptions(pv);
  updatePickupState();
  updatePayDetail();
}

function isPickup() { return $("c-shipping").value === "pickup"; }

function updatePickupState() {
  const pickup = isPickup();
  $("addr-req").hidden = pickup;
  $("city-req").hidden = pickup;
  $("c-address-hint").textContent = pickup ? "Alamat tidak wajib untuk ambil di toko" : "Jalan, no. rumah, RT/RW, kelurahan, kecamatan";
}
function updatePayDetail() {
  const pay = STORE.payments.find(x => x.id === $("c-payment").value);
  $("pay-detail").textContent = pay ? pay.detail : "";
}

/* ---------- Render list + summary ---------- */
function render() {
  let summary;
  try {
    summary = Cart.summary();
  } catch (e) {
    console.error(e);
    built = false;
    errorState(root);
    return;
  }

  $("clear-cart").hidden = summary.lines.length === 0;

  if (!summary.lines.length) {
    built = false;
    root.innerHTML = emptyState("bx-shopping-bag", "Keranjang masih kosong", "Yuk pilih baju lucu untuk si kecil!",
      `<a href="${pageUrl(`catalog.html`)}" class="btn btn-primary"><i class="bx bx-grid-alt" aria-hidden="true"></i> Lihat Katalog</a>`);
    return;
  }
  if (!built) buildLayout();

  $("cart-list").innerHTML = summary.lines.map(cartItemHTML).join("");
  $("summary").innerHTML = `
    <div class="summary-row"><span>Subtotal (${summary.count} item)</span><strong>${formatRupiah(summary.total + summary.savings)}</strong></div>
    ${summary.savings > 0 ? `<div class="summary-row save"><span><i class="bx bx-purchase-tag" aria-hidden="true"></i> Hemat</span><span>−${formatRupiah(summary.savings)}</span></div>` : ""}
    <div class="summary-row total"><span>Total</span><span>${formatRupiah(summary.total)}</span></div>
    <p class="note"><i class="bx bx-info-circle" aria-hidden="true"></i>Belum termasuk ongkir. Ongkir dikonfirmasi admin lewat WhatsApp.</p>`;
}

/* ---------- Cart interactions (event delegation) ---------- */
root.addEventListener("click", e => {
  const btn = e.target.closest("[data-remove],[data-inc],[data-dec]");
  if (!btn) return;
  const key = btn.dataset.remove || btn.dataset.inc || btn.dataset.dec;
  const [id, size] = key.split("|");
  const item = Cart.items().find(i => i.id === id && i.size === size);
  if (!item) return;
  if (btn.dataset.remove) { Cart.remove(id, size); toast("Dihapus dari keranjang", "bx-trash"); }
  else if (btn.dataset.inc) Cart.setQty(id, size, item.qty + 1);
  else if (item.qty > 1) Cart.setQty(id, size, item.qty - 1);
  else { Cart.remove(id, size); toast("Dihapus dari keranjang", "bx-trash"); }
  render();
  // keep focus on the same control for keyboard users
  const again = root.querySelector(`[data-${btn.dataset.inc ? "inc" : "dec"}="${key}"]`);
  if (again && !btn.dataset.remove) again.focus();
});
root.addEventListener("change", e => {
  const input = e.target.closest("[data-qty]");
  if (!input) return;
  const [id, size] = input.dataset.qty.split("|");
  Cart.setQty(id, size, Math.max(0, parseInt(input.value, 10) || 0));
  render();
});

$("clear-cart").addEventListener("click", () => {
  if (confirm("Kosongkan semua isi keranjang?")) { Cart.clear(); render(); }
});

/* ---------- Checkout ---------- */
function setInvalid(id, invalid) {
  const field = $(id).closest(".field");
  field.classList.toggle("invalid", invalid);
  $(id).setAttribute("aria-invalid", invalid);
  return invalid;
}

function validate() {
  const pickup = isPickup();
  const v = id => $(id).value.trim();
  const errors = [
    setInvalid("c-name", !v("c-name")),
    setInvalid("c-phone", !WA.isValidNumber(v("c-phone"))),
    setInvalid("c-shipping", !v("c-shipping")),
    setInvalid("c-address", !pickup && !v("c-address")),
    setInvalid("c-city", !pickup && !v("c-city")),
    setInvalid("c-postal", !!v("c-postal") && !/^\d{5}$/.test(v("c-postal")))
  ];
  // Cash is only possible when picking up at the store
  const cashNotPickup = v("c-payment") === "cash" && !pickup;
  $("c-payment-msg").textContent = cashNotPickup ? STORE.payments.find(p => p.id === "cash").detail : "Wajib diisi";
  errors.push(setInvalid("c-payment", !v("c-payment") || cashNotPickup));
  return !errors.some(Boolean);
}

function bindForm() {
  const form = $("checkout-form");
  $("c-shipping").addEventListener("change", () => { updatePickupState(); });
  $("c-payment").addEventListener("change", updatePayDetail);
  // Clear an error as soon as the user fixes the field
  form.addEventListener("input", e => {
    const f = e.target.closest(".field");
    if (f && f.classList.contains("invalid")) { f.classList.remove("invalid"); e.target.removeAttribute("aria-invalid"); }
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    if (!validate()) {
      $("form-alert").hidden = false;
      const firstBad = form.querySelector(".invalid input, .invalid select, .invalid textarea");
      if (firstBad) firstBad.focus();
      return;
    }
    $("form-alert").hidden = true;

    const summary = Cart.summary();
    const ship = STORE.shipping.find(s => s.id === $("c-shipping").value);
    const pay = STORE.payments.find(p => p.id === $("c-payment").value);
    const customer = {
      name: $("c-name").value.trim(),
      phone: $("c-phone").value.trim(),
      address: $("c-address").value.trim(),
      city: $("c-city").value.trim(),
      postal: $("c-postal").value.trim(),
      shippingName: ship.name,
      paymentName: pay.name,
      notes: $("c-notes").value.trim()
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
  });
}

function showSentDialog(orderId, message) {
  const m = openModal(`
    <div style="text-align:center">
      <div class="empty-icon" style="width:72px;height:72px;margin:0 auto 12px;border-radius:50%;display:grid;place-items:center;background:#e3f4ea;color:var(--wa);font-size:2.4rem"><i class="bx bxl-whatsapp" aria-hidden="true"></i></div>
      <h2 id="sent-title" class="modal-title" style="justify-content:center;padding:0">Lanjutkan di WhatsApp</h2>
      <p class="muted">Pesanan ${orderId} sudah disiapkan di WhatsApp. Tekan "Kirim" di WhatsApp, lalu admin akan membalas dengan total ongkir dan cara bayar.</p>
      <div style="display:grid;gap:8px;margin-top:16px">
        <button type="button" class="btn btn-primary" id="sent-clear"><i class="bx bx-check" aria-hidden="true"></i>Sudah terkirim, kosongkan keranjang</button>
        <a class="btn btn-wa" href="${WA.link(message)}" target="_blank" rel="noopener"><i class="bx bx-redo" aria-hidden="true"></i>Buka WhatsApp lagi</a>
        <button type="button" class="btn btn-ghost" id="sent-keep">Tetap simpan keranjang</button>
      </div>
    </div>`, { labelledBy: "sent-title" });
  m.querySelector("#sent-clear").addEventListener("click", () => {
    Cart.clear();
    closeModal();
    location.href = pageUrl("index.html");
  });
  m.querySelector("#sent-keep").addEventListener("click", closeModal);
}

render();
window.addEventListener("storage", render);
