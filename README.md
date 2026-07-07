# Nabila Shop Catalog Website

Website katalog produk statis untuk Nabila Shop, usaha homemade food di Surabaya.

Website ini bukan toko online penuh. Tidak ada checkout, keranjang, login, payment gateway, atau transaksi online. Semua CTA diarahkan ke WhatsApp, Instagram, Shopee, Tokopedia, GoFood, dan GrabFood.

## Fitur

- Beranda landing page dengan CTA WhatsApp.
- Katalog produk dengan filter kategori.
- Halaman detail produk dinamis dari data.
- Halaman Tentang, Custom Order, Galeri, Cara Pemesanan, Area Pengiriman, FAQ, Blog, Syarat Ketentuan, dan Kontak.
- Form pemesanan sederhana yang redirect ke WhatsApp.
- Schema JSON-LD untuk LocalBusiness, FoodEstablishment, Bakery, Organization, Product, FAQPage, BreadcrumbList, dan WebSite.
- `robots.txt`, `sitemap.xml`, dan `llms.txt`.
- Data produk, FAQ, bisnis, blog, dan galeri terpisah di `src/data`.
- Build tanpa dependency eksternal.

## Struktur Folder

```txt
src/
  assets/
    client.js
    styles.css
  data/
    blog.js
    business.js
    faq.js
    gallery.js
    products.js
scripts/
  build.mjs
  dev-server.mjs
public/
  images/
dist/
```

## Cara Menjalankan

Build website:

```bash
npm run build
```

Jika PowerShell Windows memblokir `npm.ps1`, gunakan:

```bash
npm.cmd run build
```

Jalankan server lokal:

```bash
npm run dev
```

Atau di PowerShell:

```bash
npm.cmd run dev
```

Server lokal berjalan di:

```txt
http://localhost:4173
```

## Cara Mengganti Data Produk

Edit file:

```txt
src/data/products.js
```

Setiap produk memiliki:

- `name`
- `slug`
- `category`
- `short`
- `description`
- `image`
- `gallery`
- `badges`
- `suitableFor`

Setelah mengedit, jalankan ulang:

```bash
npm run build
```

## Cara Mengganti FAQ

Edit file:

```txt
src/data/faq.js
```

FAQ otomatis muncul di halaman `/faq` dan beberapa FAQ utama tampil di beranda.

## Cara Mengganti Data Bisnis

Edit file:

```txt
src/data/business.js
```

Di sana ada nomor WhatsApp, alamat, email, Google Maps, link marketplace, link food delivery, logo, dan gambar hero.

## Cara Mengubah Nomor WhatsApp

Edit:

```js
whatsapp: "62817374821"
```

di:

```txt
src/data/business.js
```

Untuk form kontak, nomor juga digunakan di `src/assets/client.js`. Jika nomor berubah, sesuaikan bagian:

```js
https://wa.me/62817374821
```

## Cara Mengganti Foto

Simpan foto di:

```txt
public/images/
```

Gunakan nama file huruf kecil, tanpa spasi, dan pakai tanda strip.

Contoh:

```txt
public/images/produk/fruit-tart/fruit-tart-nabila-shop-surabaya-1.webp
```

Lalu update path gambar di:

```txt
src/data/products.js
src/data/gallery.js
src/data/business.js
```

## Cara Mengganti Link TikTok

Edit:

```js
tiktok: "#"
```

di:

```txt
src/data/business.js
```

Saat link TikTok sudah tersedia, ubah `#` menjadi URL resmi TikTok.

## Cara Mengubah Domain Canonical

Edit:

```js
siteUrl: "https://nabilashop-surabaya.com"
```

di:

```txt
src/data/business.js
```

Atau saat build gunakan environment variable:

```bash
SITE_URL=https://domain-anda.com npm run build
```

## Cara Deploy

Folder hasil build ada di:

```txt
dist/
```

Upload isi folder `dist` ke hosting statis seperti:

- Netlify
- Vercel static output
- Cloudflare Pages
- GitHub Pages
- cPanel static hosting

Build command:

```bash
npm run build
```

Publish directory:

```txt
dist
```

## Catatan

Klaim pada website mengikuti data yang tersedia: Halal, NIB, homemade, non-UPF, tanpa pengawet, fresh, serta melayani Surabaya dan Sidoarjo. Nomor sertifikat atau logo resmi tambahan tidak dibuat karena file sertifikat/logo tidak tersedia.
