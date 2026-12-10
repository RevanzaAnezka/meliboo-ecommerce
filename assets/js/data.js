/* =========================================================
   MELIBOO — Store configuration & default product data
   ---------------------------------------------------------
   Everything marked "TEMPLATE" is placeholder data.
   Replace it with the real values from the store owner.
   ========================================================= */

const STORE = {
  name: "Meliboo",
  tagline: "Grosir Pakaian Anak",

  // WhatsApp number in international format (no +, no spaces, no leading 0)
  whatsapp: "6281293998989",
  whatsappDisplay: "0812 9399 8989",

  instagram: "https://www.instagram.com/malibu.grosirbajuanak/",
  instagramHandle: "@malibu.grosirbajuanak",
  tiktok: "",            // TEMPLATE: e.g. "https://www.tiktok.com/@malibu" (hidden when empty)
  tiktokHandle: "",
  facebook: "",          // TEMPLATE (hidden when empty)

  // TEMPLATE: exact floor / block / unit number
  address: "Cipulir Mall, Lt. __ Blok __ No. __, Jl. Ciledug Raya, Cipulir, Kebayoran Lama, Jakarta Selatan 12230",
  mapsQuery: "Cipulir Mall Kebayoran Lama Jakarta Selatan",

  // TEMPLATE: opening hours. day: 0 = Sunday ... 6 = Saturday
  hours: [
    { day: 1, open: "08:00", close: "17:00" },
    { day: 2, open: "08:00", close: "17:00" },
    { day: 3, open: "08:00", close: "17:00" },
    { day: 4, open: "08:00", close: "17:00" },
    { day: 5, open: "08:00", close: "17:00" },
    { day: 6, open: "08:00", close: "17:00" },
    { day: 0, open: null, close: null } // closed
  ],

  // Shipping options shown at checkout
  shipping: [
    { id: "pickup",   name: "Ambil di toko (Cipulir Mall)", group: "store" },
    { id: "gosend",   name: "GoSend Instant (Gojek)",  group: "instant" },
    { id: "gosend-sd",name: "GoSend Same Day (Gojek)", group: "instant" },
    { id: "grab",     name: "GrabExpress",  group: "instant" },
    { id: "maxim",    name: "Maxim Delivery", group: "instant" },
    { id: "lalamove", name: "Lalamove",     group: "instant" },
    { id: "paxel",    name: "Paxel",        group: "instant" },
    { id: "jne",      name: "JNE",          group: "courier" },
    { id: "jnt",      name: "J&T Express",  group: "courier" },
    { id: "jnt-cargo",name: "J&T Cargo",    group: "courier" },
    { id: "sicepat",  name: "SiCepat",      group: "courier" },
    { id: "anteraja", name: "AnterAja",     group: "courier" },
    { id: "spx",      name: "SPX Express (Shopee)", group: "courier" },
    { id: "ninja",    name: "Ninja Xpress", group: "courier" },
    { id: "idexpress",name: "ID Express",   group: "courier" },
    { id: "lion",     name: "Lion Parcel",  group: "courier" },
    { id: "sap",      name: "SAP Express",  group: "courier" },
    { id: "tiki",     name: "TIKI",         group: "courier" },
    { id: "pos",      name: "POS Indonesia",group: "courier" },
    { id: "wahana",   name: "Wahana",       group: "courier" },
    { id: "indah",    name: "Indah Cargo",  group: "cargo" },
    { id: "dakota",   name: "Dakota Cargo", group: "cargo" },
    { id: "other",    name: "Lainnya (tulis di catatan)", group: "other" }
  ],

  // TEMPLATE: payment methods & account numbers
  payments: [
    { id: "bca",     name: "Transfer BCA",     detail: "TEMPLATE 123-456-7890 a.n. Meliboo" },
    { id: "bri",     name: "Transfer BRI",     detail: "TEMPLATE 0123-01-012345-50-1 a.n. Meliboo" },
    { id: "mandiri", name: "Transfer Mandiri", detail: "TEMPLATE 123-00-1234567-8 a.n. Meliboo" },
    { id: "qris",    name: "QRIS",             detail: "QRIS dikirim lewat WhatsApp" },
    { id: "ewallet", name: "GoPay / OVO / DANA / ShopeePay", detail: "TEMPLATE 0812 9399 8989" },
    { id: "cash",    name: "Tunai di toko", detail: "Hanya untuk ambil di toko" }
  ]
};

/* Size codes, smallest first */
const SIZES = ["S", "M", "L", "XL", "Jumbo"];

/* Display labels (Indonesian) for the codes used in the data */
const LABELS = {
  category: { ceo: "CEO", jena: "Jena Jena", animal: "Hewan Lucu", dino: "Dino" },
  gender: { girl: "Perempuan", boy: "Laki-laki", unisex: "Unisex" },
  color: {
    pink: "Pink", red: "Merah", yellow: "Kuning", blue: "Biru", navy: "Navy",
    green: "Hijau", brown: "Cokelat", cream: "Krem", black: "Hitam", purple: "Ungu"
  },
  status: { available: "Tersedia", sale: "Diskon", sold: "Habis" },
  sort: { newest: "Terbaru", priceAsc: "Harga terendah", priceDesc: "Harga tertinggi", name: "Nama A–Z" },
  orderStatus: { new: "Baru", processing: "Diproses", shipped: "Dikirim", done: "Selesai", cancelled: "Batal" },
  day: ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"],
  shippingGroup: { store: "Ambil sendiri", instant: "Instan / Same day", courier: "Ekspedisi reguler", cargo: "Kargo (grosir besar)", other: "Lainnya" }
};

const FAQ = [
  { q: "Apakah harus membuat akun?", a: "Tidak. Cukup isi nama dan alamat saat checkout, pesanan dikirim lewat WhatsApp." },
  { q: "Bagaimana cara bayar?", a: "Setelah admin mengonfirmasi stok dan ongkir lewat WhatsApp, Anda bisa transfer bank, QRIS, atau e-wallet." },
  { q: "Apakah stok di website selalu terbaru?", a: "Stok diperbarui oleh admin secara berkala. Admin akan mengonfirmasi ketersediaan sebelum pembayaran." }
];

/* Size chart (cm) and price list per size — from the store's size chart & price list.
   price      = price per piece (set) in Rp, same for every design
   dozenPrice = price per lusin (12 pcs) */
const SIZE_GUIDE = [
  { size: "S",     age: "2–3", shirtLength: 36, chest: 28.5, pantsLength: 27.5, price: 19000, dozenPrice: 228000 },
  { size: "M",     age: "3–4", shirtLength: 38, chest: 30.5, pantsLength: 29.5, price: 20000, dozenPrice: 240000 },
  { size: "L",     age: "4–5", shirtLength: 40, chest: 32.5, pantsLength: 31.5, price: 21000, dozenPrice: 252000 },
  { size: "XL",    age: "5–6", shirtLength: 42, chest: 34.5, pantsLength: 33.5, price: 22000, dozenPrice: 264000 },
  { size: "Jumbo", age: "6–8", shirtLength: 50, chest: 38,   pantsLength: 42.5, price: 25000, dozenPrice: 300000 }
];

const CATEGORIES = [
  { id: "ceo",    icon: "bx-money" },
  { id: "jena",   icon: "bx-music" },
  { id: "animal", icon: "bxs-cat" },
  { id: "dino",   icon: "bx-dino" }
];

const COLORS = {
  pink:   "#e83e8c",
  red:    "#d62828",
  yellow: "#f4c20d",
  blue:   "#2f80ed",
  navy:   "#1f2a5c",
  green:  "#4caf50",
  brown:  "#7b3f1d",
  cream:  "#f1e3c8",
  black:  "#222222",
  purple: "#8e44ad"
};

/* ---------------------------------------------------------
   Default products (from the store's product photos).
   Prices come from SIZE_GUIDE (per size, same for all designs).
   discountPct    = % off every size while status is "sale"
   status         = "available" | "sale" | "sold"
   --------------------------------------------------------- */
const DEFAULT_PRODUCTS = [
  {
    id: "p01",
    name: "Set Jersey Full CEO Imut",
    category: "ceo",
    gender: "girl",
    sizes: ["S", "M", "L", "XL", "Jumbo"],
    colors: ["pink", "black"],
    discountPct: 0,
    status: "available",
    featured: true,
    fabric: "Jersey milk full print (polyester), adem & melar",
    description: "Setelan kaos dan celana pendek motif \"CEO Imut\" warna pink cerah dengan tulisan \"Smarter Girl Brighter Future\". Bahan jersey ringan, tidak panas, cocok untuk main dan jalan-jalan.",
    images: ["assets/images/products/ceo-imut.jpg"],
    createdAt: "2026-11-01"
  },
  {
    id: "p02",
    name: "Set Jersey Full Teddy Bear",
    category: "animal",
    gender: "unisex",
    sizes: ["S", "M", "L", "XL", "Jumbo"],
    colors: ["brown", "green", "cream"],
    discountPct: 0,
    status: "available",
    featured: true,
    fabric: "Jersey milk full print (polyester), adem & melar",
    description: "Motif patchwork rajut dengan beruang teddy lucu, warna cokelat, hijau dan krem. Bisa untuk anak laki-laki maupun perempuan.",
    images: ["assets/images/products/teddy-bear.jpg"],
    createdAt: "2026-11-03"
  },
  {
    id: "p03",
    name: "Set Jersey Full Sheep Denim",
    category: "animal",
    gender: "unisex",
    sizes: ["S", "M", "L", "XL", "Jumbo"],
    colors: ["navy", "cream", "blue"],
    discountPct: 10,
    status: "sale",
    featured: true,
    fabric: "Jersey milk full print (polyester), celana motif denim",
    description: "Kaos garis navy-krem dengan domba 3D bertopi, dipadukan celana bermotif denim. Tampil kece tanpa bahan jeans yang kaku.",
    images: ["assets/images/products/sheep-denim.jpg"],
    createdAt: "2026-11-05"
  },
  {
    id: "p04",
    name: "Set Jersey Full Jena Jena Drummer",
    category: "jena",
    gender: "boy",
    sizes: ["S", "M", "L", "XL", "Jumbo"],
    colors: ["red", "black", "yellow"],
    discountPct: 0,
    status: "available",
    featured: true,
    fabric: "Jersey milk full print (polyester), adem & melar",
    description: "Motif \"Jena Jena – He Liki Liki\" dengan karakter drummer, warna merah, hitam dan kuning yang sporty.",
    images: ["assets/images/products/jena-jena-drummer.jpg"],
    createdAt: "2026-11-08"
  },
  {
    id: "p05",
    name: "Set Jersey Full Jena Pink",
    category: "jena",
    gender: "girl",
    sizes: ["S", "M", "L", "XL", "Jumbo"],
    colors: ["pink", "blue"],
    discountPct: 0,
    status: "available",
    featured: false,
    fabric: "Jersey milk full print (polyester), adem & melar",
    description: "Versi pink pastel dari motif \"Jena Jena\" dengan karakter anak perempuan berkacamata dan hati-hati lucu.",
    images: ["assets/images/products/jena-pink.jpg"],
    createdAt: "2026-11-10"
  },
  {
    id: "p06",
    name: "Set Jersey Full CEO Cantik",
    category: "ceo",
    gender: "girl",
    sizes: ["S", "M", "L", "XL", "Jumbo"],
    colors: ["pink", "blue", "purple"],
    discountPct: 0,
    status: "available",
    featured: true,
    fabric: "Jersey milk full print (polyester), adem & melar",
    description: "Motif \"CEO Cantik\" bertema kota London dengan Big Ben dan bus merah. Celana model 3/4 untuk gerak lebih bebas.",
    images: ["assets/images/products/ceo-cantik.jpg"],
    createdAt: "2026-11-12"
  },
  {
    id: "p07",
    name: "Set Jersey Full Jena Jena Gitar",
    category: "jena",
    gender: "unisex",
    sizes: ["S", "M", "L", "XL", "Jumbo"],
    colors: ["blue", "yellow"],
    discountPct: 0,
    status: "available",
    featured: false,
    fabric: "Jersey milk full print (polyester), kerah rib hitam, lengan bergaris",
    description: "Motif graffiti biru \"Jena Jena\" dengan karakter bermain gitar. Detail kerah rib dan lengan bergaris yang rapi.",
    images: ["assets/images/products/jena-jena-gitar.jpg"],
    createdAt: "2026-11-15"
  },
  {
    id: "p08",
    name: "Set Jersey Full Dino 3D",
    category: "dino",
    gender: "unisex",
    sizes: ["S", "M", "L", "XL", "Jumbo"],
    colors: ["green", "yellow"],
    discountPct: 0,
    status: "available",
    featured: true,
    fabric: "Jersey milk full print (polyester), adem & melar",
    description: "Motif \"Super Dino\" 3D dengan dinosaurus hijau, telur dan gunung berapi. Favorit anak pecinta dino!",
    images: ["assets/images/products/dino-3d.jpg"],
    createdAt: "2026-11-18"
  },
  {
    id: "p09",
    name: "Set Jersey Full Jena-Jena Rocker",
    category: "jena",
    gender: "girl",
    sizes: ["S", "M", "L", "XL", "Jumbo"],
    colors: ["pink", "blue", "yellow"],
    discountPct: 0,
    status: "sold",
    featured: false,
    fabric: "Jersey milk full print (polyester), celana motif denim",
    description: "Karakter rocker \"Jena-Jena\" dengan gitar merah dan kucing lucu, dipadukan celana motif denim.",
    images: ["assets/images/products/jena-jena-rocker.jpg"],
    createdAt: "2026-11-20"
  }
];
