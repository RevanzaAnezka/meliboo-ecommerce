/* =========================================================
   MELIBOO — Data layer (localStorage)
   Products, cart, wishlist, orders, pricing, WhatsApp links
   ========================================================= */

const KEYS = {
  products: "malibu_products",
  cart: "malibu_cart",
  wishlist: "malibu_wishlist",
  orders: "malibu_orders"
};

/* ---------- paths (index.html at root, other pages in /pages) ---------- */
const IN_PAGES_DIR = /\/pages\/[^/]*$/.test(location.pathname);
const ROOT = IN_PAGES_DIR ? "../" : "";

/** Link to a page, e.g. pageUrl("catalog.html?size=3-4") or pageUrl("index.html"). */
function pageUrl(name) {
  if (name === "index.html" || name.startsWith("index.html")) return ROOT + name;
  return (IN_PAGES_DIR ? "" : "pages/") + name;
}

/** Resolves a stored asset path (e.g. "assets/images/products/x.jpg") from the current page. */
function asset(path) {
  if (!path || /^(data:|blob:|https?:|\/|\.\.\/)/.test(path)) return path || "";
  if (path.startsWith("images/")) path = "assets/" + path; // data saved before the assets/ folder
  return ROOT + path;
}

/* ---------- safe JSON helpers ---------- */
function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    console.warn("Could not read", key, e);
    return fallback;
  }
}
function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value)); // may throw QuotaExceededError
}

/* ---------- formatting ---------- */
function formatRupiah(n) {
  return "Rp" + Math.round(Number(n) || 0).toLocaleString("id-ID");
}
function formatNumber(n) {
  return Math.round(Number(n) || 0).toLocaleString("id-ID");
}
/** "S" -> "S (2–3 th)" */
function sizeLabel(size) {
  const row = SIZE_GUIDE.find(r => r.size === size);
  return row ? `${size} (${row.age} th)` : String(size);
}
function escapeHTML(str) {
  return String(str ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* =========================================================
   PRODUCTS
   ========================================================= */
const Products = {
  /** Returns all products. Throws if data is corrupt (pages show an error state). */
  all() {
    const raw = localStorage.getItem(KEYS.products);
    if (!raw) {
      const seed = structuredClone(DEFAULT_PRODUCTS);
      try { writeJSON(KEYS.products, seed); } catch (e) { /* storage blocked: still show defaults */ }
      return seed;
    }
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) throw new Error("Product data is not a list");
    // Older saved data used { id, en } text; keep only the Indonesian part
    const plain = v => (v && typeof v === "object" ? v.id || "" : v || "");
    return list.map(p => normalizeProduct({ ...p, fabric: plain(p.fabric), description: plain(p.description) }));
  },
  get(id) {
    return this.all().find(p => p.id === id) || null;
  },
  saveAll(list) {
    writeJSON(KEYS.products, list);
  },
  upsert(product) {
    const list = this.all();
    const i = list.findIndex(p => p.id === product.id);
    if (i >= 0) list[i] = product; else list.unshift(product);
    this.saveAll(list);
  },
  remove(id) {
    this.saveAll(this.all().filter(p => p.id !== id));
  },
  reset() {
    this.saveAll(structuredClone(DEFAULT_PRODUCTS));
  },
  newId() {
    return "p" + Date.now().toString(36);
  },
  /** Normal price of one set in this size (from the price list). */
  basePrice(size) {
    const row = SIZE_GUIDE.find(r => r.size === size);
    return row ? row.price : 0;
  },
  /** Price a customer pays for one set of product p in this size (discount applied when on sale). */
  unitPrice(p, size) {
    const base = this.basePrice(size);
    const pct = p.status === "sale" ? Number(p.discountPct) || 0 : 0;
    return Math.round(base * (1 - pct / 100) / 100) * 100;
  },
  /** Lowest price of p over its available sizes ("mulai Rp…"). */
  minPrice(p) {
    const prices = (p.sizes || []).map(s => this.unitPrice(p, s)).filter(Boolean);
    return prices.length ? Math.min(...prices) : 0;
  },
  isAvailable(p) {
    return p && p.status !== "sold";
  }
};

/** Upgrades products saved with the old format (age sizes "1-2", per-product prices). */
function normalizeProduct(p) {
  let sizes = (p.sizes || []).filter(s => SIZES.includes(s));
  if (!sizes.length) sizes = [...SIZES];
  let discountPct = Number(p.discountPct) || 0;
  if (!discountPct && p.salePrice && p.price) discountPct = Math.round((1 - p.salePrice / p.price) * 100);
  const { price, salePrice, wholesalePrice, wholesaleMin, ...rest } = p;
  return { ...rest, sizes, discountPct };
}

/* =========================================================
   CART  — items: { id, size, qty }
   ========================================================= */
const Cart = {
  items() {
    const items = readJSON(KEYS.cart, []);
    return Array.isArray(items) ? items : [];
  },
  save(items) {
    writeJSON(KEYS.cart, items);
    document.dispatchEvent(new CustomEvent("cartchange"));
  },
  add(id, size, qty = 1) {
    const items = this.items();
    const found = items.find(i => i.id === id && i.size === size);
    if (found) found.qty += qty; else items.push({ id, size, qty });
    this.save(items);
  },
  setQty(id, size, qty) {
    let items = this.items();
    if (qty <= 0) items = items.filter(i => !(i.id === id && i.size === size));
    else items.forEach(i => { if (i.id === id && i.size === size) i.qty = Math.min(qty, 999); });
    this.save(items);
  },
  remove(id, size) {
    this.save(this.items().filter(i => !(i.id === id && i.size === size)));
  },
  clear() {
    this.save([]);
  },
  count() {
    return this.items().reduce((s, i) => s + i.qty, 0);
  },

  /** Builds priced lines: each line uses the price of its size (discount applied when on sale). */
  summary() {
    const products = Products.all();
    const lines = [];
    let total = 0, normalTotal = 0, count = 0;
    this.items().forEach(item => {
      const p = products.find(x => x.id === item.id);
      if (!p || !SIZES.includes(item.size)) return; // product deleted, or a size from the old size list
      const line = { ...item, product: p };
      line.unit = Products.unitPrice(p, item.size);
      line.lineTotal = line.unit * line.qty;
      total += line.lineTotal;
      normalTotal += Products.basePrice(item.size) * line.qty;
      count += line.qty;
      lines.push(line);
    });
    return { lines, total, savings: normalTotal - total, count };
  }
};

/* =========================================================
   WISHLIST — list of product ids
   ========================================================= */
const Wishlist = {
  ids() {
    const ids = readJSON(KEYS.wishlist, []);
    return Array.isArray(ids) ? ids : [];
  },
  has(id) { return this.ids().includes(id); },
  toggle(id) {
    const ids = this.ids();
    const i = ids.indexOf(id);
    if (i >= 0) ids.splice(i, 1); else ids.push(id);
    writeJSON(KEYS.wishlist, ids);
    document.dispatchEvent(new CustomEvent("wishlistchange"));
    return i < 0; // true = added
  },
  count() {
    const existing = Products.all().map(p => p.id);
    return this.ids().filter(id => existing.includes(id)).length;
  }
};

/* =========================================================
   ORDERS (prototype: saved on this device for the admin page)
   ========================================================= */
const Orders = {
  all() {
    const o = readJSON(KEYS.orders, []);
    return Array.isArray(o) ? o : [];
  },
  add(order) {
    const list = this.all();
    list.unshift(order);
    try { writeJSON(KEYS.orders, list.slice(0, 200)); } catch (e) { console.warn(e); }
  },
  update(id, changes) {
    const list = this.all().map(o => (o.id === id ? { ...o, ...changes } : o));
    writeJSON(KEYS.orders, list);
  },
  remove(id) {
    writeJSON(KEYS.orders, this.all().filter(o => o.id !== id));
  },
  newId() {
    const d = new Date();
    const pad = n => String(n).padStart(2, "0");
    return `MLB-${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  }
};

/* =========================================================
   WHATSAPP
   ========================================================= */
const WA = {
  link(message, number = STORE.whatsapp) {
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  },
  /** Normalises Indonesian numbers: 0812... / +62812... / 62812... -> 62812... */
  normalizeNumber(input) {
    let n = String(input || "").replace(/[^\d+]/g, "");
    if (n.startsWith("+")) n = n.slice(1);
    if (n.startsWith("0")) n = "62" + n.slice(1);
    if (n.startsWith("8")) n = "62" + n;
    return n;
  },
  isValidNumber(input) {
    return /^628\d{7,11}$/.test(this.normalizeNumber(input));
  },
  productUrl(id) {
    return new URL(pageUrl(`product.html?id=${encodeURIComponent(id)}`), location.href).href;
  },
  generalMessage() {
    return "Halo Meliboo, saya mau tanya-tanya tentang produknya.";
  },
  askMessage(p) {
    return `Halo Meliboo, saya mau tanya tentang produk ini:\n\n*${p.name}*\nMulai ${formatRupiah(Products.minPrice(p))}\nLink: ${this.productUrl(p.id)}`;
  },
  quickOrderMessage(p, size, qty) {
    return `Halo Meliboo, saya mau pesan:\n\n*${p.name}*\nUkuran: ${sizeLabel(size)}\nQty: ${qty}\n${formatRupiah(Products.unitPrice(p, size))} / set\nLink: ${this.productUrl(p.id)}\n\nMohon info total ongkir & cara pembayarannya. Terima kasih!`;
  },
  /** Full order message built from the cart summary + checkout form. */
  orderMessage(orderId, summary, customer) {
    const L = [];
    L.push(`*PESANAN BARU — ${STORE.name}*`);
    L.push(`No. pesanan: ${orderId}`);
    L.push("");
    L.push("Halo Meliboo, saya mau pesan:");
    L.push("");
    L.push(`*Daftar barang:*`);
    summary.lines.forEach((l, i) => {
      L.push(`${i + 1}. ${l.product.name}`);
      L.push(`   Ukuran: ${sizeLabel(l.size)} | ${l.qty} x ${formatRupiah(l.unit)}`);
      L.push(`   = ${formatRupiah(l.lineTotal)}`);
    });
    L.push("");
    L.push(`*Total barang: ${formatRupiah(summary.total)}* (belum termasuk ongkir)`);
    L.push("");
    L.push(`*Data pemesan:*`);
    L.push(`Nama: ${customer.name}`);
    L.push(`No. WA: ${customer.phone}`);
    if (customer.address) {
      L.push(`Alamat: ${customer.address}${customer.city ? ", " + customer.city : ""}${customer.postal ? " " + customer.postal : ""}`);
    }
    L.push(`Pengiriman: ${customer.shippingName}`);
    L.push(`Pembayaran: ${customer.paymentName}`);
    if (customer.notes) L.push(`Catatan: ${customer.notes}`);
    L.push("");
    L.push("Mohon info total ongkir & cara pembayarannya. Terima kasih!");
    return L.join("\n");
  }
};
