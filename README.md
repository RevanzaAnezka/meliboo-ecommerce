# Meliboo — Kids' Clothing Catalogue (HCI Final Project, Group 3)

Frontend-only prototype: HTML, CSS, JavaScript + [Boxicons](https://boxicons.com). No build step.

## Run
Double-click `index.html`, or run a local server for the most reliable behaviour:
```
npx serve .        # or: python -m http.server
```

## Folder structure
```
index.html                    Home (entry point)
pages/                        All other pages (catalog, product, cart, wishlist, about, admin)
assets/
├── css/base.css              Shared styles — loaded on every page
├── css/pages/*.css           One stylesheet per page (home, catalog, product, cart, about, admin)
├── js/data.js, store.js,     Shared scripts — load order: data.js → store.js → ui.js
│   ui.js, hours.js           (hours.js only on home + about)
├── js/pages/*.js             One script per page (home, catalog, product, cart, wishlist, about, admin)
└── images/                   Logo, favicon, products/
```
Links between pages are built with `pageUrl()` and image paths with `asset()` (both in `assets/js/store.js`),
so they work from both `index.html` and `pages/`.

## Pages
| File | Purpose |
|---|---|
| `index.html` | Home: hero, shop by age, themes, featured products, how to order |
| `pages/catalog.html` | Search + filters (age, theme, gender, colour, price, in stock, on sale) + sort |
| `pages/product.html?id=p01` | Product detail: photos, sizes, size guide, qty, add to cart, order via WhatsApp, share |
| `pages/cart.html` | Cart + guest checkout → pre-filled WhatsApp message |
| `pages/wishlist.html` | Saved products |
| `pages/about.html` | Location, opening hours, contacts, payment, shipping, FAQ |
| `pages/admin.html` | Owner prototype: add/edit/delete products, mark sale/sold, orders, backup |

## Where to change things
- **Store info, WhatsApp number, socials, address, hours, shipping, payments** → `assets/js/data.js` (`STORE`)
- **Products** → `assets/js/data.js` (`DEFAULT_PRODUCTS`) or the Admin page
- **Size guide** → `assets/js/data.js` (`SIZE_GUIDE`)
- **Labels (categories, genders, colours, statuses, days) + FAQ** → `assets/js/data.js` (`LABELS`, `FAQ`)
- **Page texts** → written directly in each `.html` file and page script (Indonesian only)
- **Colours & shared layout** → `assets/css/base.css` (design tokens at the top, palette taken from the logo; fonts: Fredoka for headings, Nunito for text); page-specific look → `assets/css/pages/<page>.css`

Search the code for **`TEMPLATE`** to find every placeholder that still needs real data
(prices, address unit number, opening hours, bank accounts, size measurements, TikTok link).

## Notes for the report
- Data (products edited in Admin, cart, wishlist, order log) is stored in the browser's `localStorage`,
  so it only exists on that device. A database + login is the planned next version.
- If you edit `DEFAULT_PRODUCTS` after opening the site once, use **Admin → Data backup → Restore default products**
  to load the new defaults.
