import fs from "node:fs/promises";
import path from "node:path";
import { business, channels } from "../src/data/business.js";
import { products, categories } from "../src/data/products.js";
import { faqs } from "../src/data/faq.js";
import { articles } from "../src/data/blog.js";
import { gallery } from "../src/data/gallery.js";

const root = process.cwd();
const dist = path.join(root, "dist");
const siteUrl = process.env.SITE_URL || business.siteUrl;

const routes = [
  "/",
  "/tentang/",
  "/produk/",
  "/custom-order/",
  "/galeri/",
  "/cara-pemesanan/",
  "/area-pengiriman/",
  "/faq/",
  "/blog/",
  "/syarat-ketentuan/",
  "/kontak/",
  ...products.map((product) => `/produk/${product.slug}/`)
];

const esc = (value = "") =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const waUrl = (message) =>
  `https://wa.me/${business.whatsapp}?text=${encodeURIComponent(message)}`;

const productMessage = (name) =>
  `Halo Nabila Shop, saya tertarik dengan produk ${name}. Apakah masih tersedia dan bagaimana cara ordernya?`;

const sectionTitle = (eyebrow, title, text = "") => `
  <div class="section-heading">
    <p class="eyebrow">${esc(eyebrow)}</p>
    <h2>${esc(title)}</h2>
    ${text ? `<p>${esc(text)}</p>` : ""}
  </div>
`;

const image = (src, alt, className = "") =>
  `<img src="${src}" alt="${esc(alt)}" loading="lazy" decoding="async" class="${className}">`;

const nav = `
  <header class="site-header">
    <a class="brand" href="/">
      <img src="${business.logo}" alt="Logo Nabila Shop" width="44" height="44">
      <span><strong>Nabila Shop</strong><small>Homemade Food Surabaya</small></span>
    </a>
    <button class="menu-toggle" type="button" data-menu-toggle aria-label="Buka menu">Menu</button>
    <nav class="nav-links" data-nav>
      <a href="/">Beranda</a>
      <a href="/tentang/">Tentang</a>
      <a href="/produk/">Produk</a>
      <a href="/custom-order/">Custom Order</a>
      <a href="/galeri/">Galeri</a>
      <a href="/faq/">FAQ</a>
      <a href="/kontak/">Kontak</a>
      <a class="btn btn-primary nav-cta" href="${waUrl("Halo Nabila Shop, saya ingin order produk homemade. Boleh minta info katalog dan cara pemesanannya?")}" target="_blank" rel="noopener">Order via WhatsApp</a>
    </nav>
  </header>
`;

const footer = `
  <footer class="site-footer">
    <div>
      <h2>Nabila Shop</h2>
      <p>${esc(business.shortDescription)}</p>
      <p><strong>Alamat:</strong> ${esc(business.address)}</p>
    </div>
    <div>
      <h3>Halaman</h3>
      <a href="/produk/">Katalog Produk</a>
      <a href="/custom-order/">Custom Order</a>
      <a href="/cara-pemesanan/">Cara Pemesanan</a>
      <a href="/area-pengiriman/">Area Pengiriman</a>
    </div>
    <div>
      <h3>Order Resmi</h3>
      ${channels.map((item) => `<a href="${item.href}" target="_blank" rel="noopener">${item.label}</a>`).join("")}
    </div>
  </footer>
`;

function baseSchemas() {
  return [
    {
      "@context": "https://schema.org",
      "@type": ["LocalBusiness", "FoodEstablishment", "Bakery"],
      name: business.name,
      description: business.shortDescription,
      image: `${siteUrl}${business.heroImage}`,
      email: business.email,
      telephone: business.phoneLocal,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Puri Citra Rungkut G10",
        addressLocality: "Surabaya",
        addressRegion: "Jawa Timur",
        addressCountry: "ID"
      },
      areaServed: business.areas,
      sameAs: [business.instagram, business.shopee, business.tokopedia, business.gofood, business.grabfood]
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: business.name,
      founder: business.owner,
      url: siteUrl,
      logo: `${siteUrl}${business.logo}`
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: business.name,
      url: siteUrl,
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteUrl}/produk/?q={search_term_string}`,
        "query-input": "required name=search_term_string"
      }
    }
  ];
}

function breadcrumbSchema(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${siteUrl}${item.href}`
    }))
  };
}

function html({ title, description, pathname, imagePath = business.heroImage, content, schemas = [] }) {
  const canonical = `${siteUrl}${pathname}`;
  const allSchemas = [...baseSchemas(), breadcrumbSchema([{ name: "Beranda", href: "/" }]), ...schemas];
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${siteUrl}${imagePath}">
  <meta property="og:url" content="${canonical}">
  <link rel="icon" href="${business.logo}">
  <link rel="stylesheet" href="/assets/styles.css">
  <script type="application/ld+json">${JSON.stringify(allSchemas)}</script>
</head>
<body>
  ${nav}
  <main>${content}</main>
  ${footer}
  <script src="/assets/client.js" defer></script>
</body>
</html>`;
}

function productCard(product) {
  return `
    <article class="product-card" data-product-card data-category="${esc(product.category)}">
      <a href="/produk/${product.slug}/" class="product-image">
        ${image(product.image, `${product.name} Nabila Shop Surabaya`)}
      </a>
      <div class="product-body">
        <p class="category">${esc(product.category)}</p>
        <h3><a href="/produk/${product.slug}/">${esc(product.name)}</a></h3>
        <p>${esc(product.short)}</p>
        <div class="badges">${product.badges.slice(0, 3).map((badge) => `<span>${esc(badge)}</span>`).join("")}</div>
        <div class="card-actions">
          <a class="btn btn-soft" href="/produk/${product.slug}/">Lihat Detail</a>
          <a class="btn btn-primary" href="${waUrl(productMessage(product.name))}" target="_blank" rel="noopener">Order via WhatsApp</a>
        </div>
      </div>
    </article>
  `;
}

function homePage() {
  const featured = products.slice(0, 12);
  const shortFaqs = faqs.slice(0, 7);
  const content = `
    <section class="hero">
      <div class="hero-copy">
        <div class="badges">${business.badges.map((badge) => `<span>${esc(badge)}</span>`).join("")}</div>
        <h1>Frozen Food, Cake & Cookies Homemade di Surabaya</h1>
        <p>Nabila Shop menyediakan frozen food non-UPF tanpa pengawet, cake fresh, kue kering, picnic roll, dessert, hampers, dan birthday cake custom untuk area Surabaya dan Sidoarjo.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="${waUrl("Halo Nabila Shop, saya ingin order produk homemade. Boleh minta info katalog dan cara pemesanannya?")}" target="_blank" rel="noopener">Langsung Order via WhatsApp</a>
          <a class="btn btn-soft" href="/produk/">Lihat Katalog Produk</a>
        </div>
      </div>
      <div class="hero-media">${image(business.heroImage, "Frozen food cake dan cookies homemade Nabila Shop Surabaya")}</div>
    </section>

    <section class="section">
      ${sectionTitle("Keunggulan", "Homemade yang rapi, fresh, dan mudah dipesan")}
      <div class="feature-grid">
        ${["Homemade & Fresh", "Frozen Food Non-UPF", "Tanpa Pengawet", "Halal & NIB", "Bisa Custom Pesanan", "Pengiriman Surabaya & Sidoarjo"].map((item) => `<article><h3>${item}</h3><p>Informasi produk jelas dan bisa dikonsultasikan langsung melalui WhatsApp.</p></article>`).join("")}
      </div>
    </section>

    <section class="section">
      ${sectionTitle("Produk Unggulan", "Katalog pilihan Nabila Shop", "Pilih produk homemade untuk keluarga, acara, hadiah, dan kebutuhan kantor.")}
      <div class="product-grid">${featured.map(productCard).join("")}</div>
    </section>

    <section class="split-section">
      <div>
        <p class="eyebrow">Custom Order</p>
        <h2>Terima Pesanan Custom Cake, Hampers & Corporate Gift</h2>
        <p>Nabila Shop melayani pesanan khusus untuk ulang tahun, acara keluarga, hampers, kebutuhan kantor, snack box, dan corporate gift. Konsultasikan kebutuhan Anda langsung melalui WhatsApp.</p>
        <a class="btn btn-primary" href="${waUrl("Halo Nabila Shop, saya ingin konsultasi pesanan custom cake/hampers/corporate gift.")}" target="_blank" rel="noopener">Konsultasi Pesanan Custom</a>
      </div>
      ${image("/images/produk/corporate-gift/corporate-gift-paket-gift-004.webp", "Corporate gift homemade Nabila Shop Surabaya", "rounded-media")}
    </section>

    <section class="section">
      ${sectionTitle("Galeri", "Dokumentasi produk dan aktivitas Nabila Shop")}
      <div class="gallery-grid">${gallery.slice(0, 6).map((item) => `<figure>${image(item.src, item.alt)}<figcaption>${esc(item.category)}</figcaption></figure>`).join("")}</div>
      <p class="center"><a class="btn btn-soft" href="/galeri/">Lihat Galeri Lengkap</a></p>
    </section>

    <section class="section social-section">
      ${sectionTitle("Sosial Media", "Instagram & TikTok Nabila Shop")}
      <div class="two-col">
        <article class="panel">
          <h3>Instagram</h3>
          <div class="mini-grid">${["/images/produk/cake-featured/cake-featured-001.webp", "/images/produk/cookies-featured/cookies-featured-001.webp", "/images/produk/hampers/hampers-paket-hampers-002.jpg"].map((src) => image(src, "Foto produk Instagram Nabila Shop")).join("")}</div>
          <a class="btn btn-soft" href="${business.instagram}" target="_blank" rel="noopener">Follow Instagram</a>
        </article>
        <article class="panel">
          <h3>TikTok</h3>
          <p>Feed TikTok Nabila Shop akan tampil di sini.</p>
          <a class="btn btn-soft" href="#" aria-disabled="true">Follow TikTok</a>
        </article>
      </div>
    </section>

    ${marketplaceSection()}
    ${testimonialsSection()}
    ${areaSection()}
    ${faqBlock(shortFaqs, true)}
    ${finalCta()}
  `;
  return html({
    title: "Nabila Shop Surabaya | Frozen Food, Cake & Cookies Homemade",
    description: "Katalog resmi Nabila Shop Surabaya untuk frozen food homemade non-UPF, cake, cookies, picnic roll, snack box, hampers, dan custom order.",
    pathname: "/",
    content,
    schemas: [faqSchema(shortFaqs)]
  });
}

function marketplaceSection() {
  return `
    <section class="section">
      ${sectionTitle("Order Resmi", "Pilih cara order yang paling nyaman untuk Anda.")}
      <div class="channel-grid">
        ${channels.map((item) => `<a class="channel-card" href="${item.href}" target="_blank" rel="noopener"><strong>${item.label}</strong><span>${item.note}</span></a>`).join("")}
      </div>
    </section>
  `;
}

function testimonialsSection() {
  const testimonials = [
    {
      src: "/images/testimoni/testimoni-pelanggan-1.webp",
      alt: "Screenshot testimoni pelanggan Nabila Shop tentang pesanan homemade",
      caption: "Review pelanggan"
    },
    {
      src: "/images/testimoni/testimoni-pelanggan-2.jpg",
      alt: "Screenshot chat pelanggan Nabila Shop setelah order produk",
      caption: "Chat pelanggan"
    },
    {
      src: "/images/testimoni/testimoni-pelanggan-3.jpg",
      alt: "Screenshot testimoni pelanggan untuk produk Nabila Shop Surabaya",
      caption: "Feedback order"
    },
    {
      src: "/images/testimoni/testimoni-pelanggan-4.jpg",
      alt: "Screenshot ulasan pelanggan Nabila Shop",
      caption: "Ulasan pelanggan"
    },
    {
      src: "/images/testimoni/testimoni-pelanggan-5.jpg",
      alt: "Screenshot testimoni pelanggan Nabila Shop untuk cake dan cookies",
      caption: "Pesanan diterima"
    },
    {
      src: "/images/testimoni/testimoni-pelanggan-6.jpg",
      alt: "Screenshot testimoni pelanggan Nabila Shop Surabaya",
      caption: "Repeat order"
    },
    {
      src: "/images/testimoni/testimoni-pelanggan-7.jpg",
      alt: "Screenshot review pelanggan Nabila Shop",
      caption: "Review singkat"
    },
    {
      src: "/images/testimoni/testimoni-pelanggan-8.jpg",
      alt: "Screenshot pelanggan memberikan feedback untuk Nabila Shop",
      caption: "Feedback pelanggan"
    },
    {
      src: "/images/testimoni/testimoni-pelanggan-9.webp",
      alt: "Screenshot testimoni produk homemade Nabila Shop",
      caption: "Produk homemade"
    },
    {
      src: "/images/testimoni/testimoni-pelanggan-10.jpg",
      alt: "Screenshot testimoni pelanggan tentang pesanan Nabila Shop",
      caption: "Kepuasan pelanggan"
    },
    {
      src: "/images/testimoni/testimoni-pelanggan-11.jpg",
      alt: "Screenshot testimoni pelanggan Nabila Shop via chat",
      caption: "Chat order"
    },
    {
      src: "/images/testimoni/testimoni-pelanggan-12.jpg",
      alt: "Screenshot ulasan pelanggan Nabila Shop Surabaya",
      caption: "Ulasan order"
    }
  ];
  return `
    <section class="section testimonials-section">
      ${sectionTitle("Testimoni", "Screenshot review pelanggan Nabila Shop", "Beberapa dokumentasi chat dan ulasan pelanggan setelah memesan produk homemade Nabila Shop.")}
      <div class="testimonial-grid">
        ${testimonials
          .map(
            (item) => `
              <figure class="testimonial-card">
                <div class="testimonial-shot">${image(item.src, item.alt)}</div>
                <figcaption>${esc(item.caption)}</figcaption>
              </figure>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function areaSection() {
  return `<section class="section area-band">${sectionTitle("Area Pengiriman", "Melayani Surabaya dan Sidoarjo")}<div class="badges large">${business.areas.map((area) => `<span>${esc(area)}</span>`).join("")}<span>Area sekitar dapat konsultasi</span></div></section>`;
}

function faqSchema(items = faqs) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a }
    }))
  };
}

function faqBlock(items = faqs, compact = false) {
  return `
    <section class="section">
      ${sectionTitle("FAQ", compact ? "Pertanyaan umum sebelum order" : "FAQ Nabila Shop")}
      <div class="faq-list">${items.map((item) => `<details><summary>${esc(item.q)}</summary><p>${esc(item.a)}</p></details>`).join("")}</div>
      ${compact ? `<p class="center"><a class="btn btn-soft" href="/faq/">Lihat FAQ Lengkap</a></p>` : ""}
    </section>
  `;
}

function finalCta() {
  return `<section class="final-cta"><h2>Mau pesan produk Nabila Shop hari ini?</h2><p>Konsultasikan stok, harga, custom order, dan pengiriman melalui WhatsApp resmi Nabila Shop.</p><a class="btn btn-primary" href="${waUrl("Halo Nabila Shop, saya ingin order produk homemade. Boleh minta info katalog dan cara pemesanannya?")}" target="_blank" rel="noopener">Langsung Order Sekarang</a></section>`;
}

function productsPage() {
  const content = `
    <section class="page-hero">
      <p class="eyebrow">Katalog Produk</p>
      <h1>Produk Homemade Nabila Shop</h1>
      <p>Filter katalog untuk melihat frozen food, cake, cookies, picnic roll, dessert, fruit tart, snack box, hampers, dan corporate gift.</p>
    </section>
    <section class="section">
      <div class="filters" data-filter-group>
        <button class="active" type="button" data-filter="Semua Produk">Semua Produk</button>
        ${categories.map((cat) => `<button type="button" data-filter="${esc(cat)}">${esc(cat)}</button>`).join("")}
      </div>
      <div class="product-grid">${products.map(productCard).join("")}</div>
    </section>
  `;
  return html({
    title: "Katalog Produk Nabila Shop Surabaya",
    description: "Lihat katalog frozen food homemade, cake, cookies, picnic roll, fruit tart, snack box, hampers, dan corporate gift Nabila Shop Surabaya.",
    pathname: "/produk/",
    content
  });
}

function productPage(product) {
  const related = products.filter((item) => item.slug !== product.slug && item.category === product.category).slice(0, 3);
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: `${siteUrl}${product.image}`,
    brand: { "@type": "Brand", name: business.name },
    offers: { "@type": "Offer", availability: "https://schema.org/InStock", priceCurrency: "IDR", url: `${siteUrl}/produk/${product.slug}/` }
  };
  const content = `
    <section class="product-detail">
      <div>
        <p class="breadcrumb"><a href="/">Beranda</a> / <a href="/produk/">Produk</a> / ${esc(product.name)}</p>
        <h1>${esc(product.name)}</h1>
        <p class="lead">${esc(product.description)}</p>
        <div class="badges">${product.badges.map((badge) => `<span>${esc(badge)}</span>`).join("")}</div>
        <h2>Keunggulan Produk</h2>
        <ul class="check-list"><li>Homemade dan mudah dikonsultasikan.</li><li>Cocok untuk area Surabaya dan Sidoarjo.</li><li>Pesanan dapat dikonfirmasi melalui WhatsApp.</li></ul>
        <h2>Cocok untuk</h2>
        <div class="badges">${product.suitableFor.map((item) => `<span>${esc(item)}</span>`).join("")}</div>
        <h2>Cara Order</h2>
        <ol><li>Klik tombol WhatsApp.</li><li>Tanyakan stok, harga, dan jadwal.</li><li>Konfirmasi pesanan sesuai kesepakatan.</li></ol>
        <a class="btn btn-primary" href="${waUrl(productMessage(product.name))}" target="_blank" rel="noopener">Order ${esc(product.name)}</a>
      </div>
      <div class="detail-media">
        ${image(product.image, `${product.name} Nabila Shop Surabaya`, "main-product-image")}
        <div class="thumb-row">${product.gallery.map((src) => image(src, `${product.name} homemade Nabila Shop`)).join("")}</div>
      </div>
    </section>
    ${related.length ? `<section class="section">${sectionTitle("Produk Terkait", `Produk ${product.category} lainnya`)}<div class="product-grid">${related.map(productCard).join("")}</div></section>` : ""}
    ${finalCta()}
  `;
  return html({
    title: `${product.name} | Nabila Shop Surabaya`,
    description: `${product.short} Order ${product.name} homemade Nabila Shop untuk Surabaya dan Sidoarjo via WhatsApp.`,
    pathname: `/produk/${product.slug}/`,
    imagePath: product.image,
    content,
    schemas: [schema, breadcrumbSchema([{ name: "Beranda", href: "/" }, { name: "Produk", href: "/produk/" }, { name: product.name, href: `/produk/${product.slug}/` }])]
  });
}

function simplePage({ pathname, title, description, h1, body, schemas = [] }) {
  return html({
    title,
    description,
    pathname,
    content: `<section class="page-hero"><p class="eyebrow">Nabila Shop</p><h1>${esc(h1)}</h1><p>${esc(description)}</p></section>${body}${finalCta()}`,
    schemas
  });
}

function aboutPage() {
  return simplePage({
    pathname: "/tentang/",
    title: "Tentang Nabila Shop Surabaya",
    description: "Profil Nabila Shop, usaha homemade food milik Lucky Ani di Puri Citra Rungkut G10 Surabaya.",
    h1: "Tentang Nabila Shop",
    body: `
      <section class="split-section">
        <div>
          <h2>Homemade food dari Surabaya</h2>
          <p>${esc(business.shortDescription)}</p>
          <p>Nabila Shop mengutamakan produk homemade, fresh made, frozen food non-UPF, tanpa pengawet, serta menerima custom order untuk keluarga, ulang tahun, kantor, hampers, dan hadiah.</p>
          <p><strong>Pemilik:</strong> ${esc(business.owner)}<br><strong>Alamat:</strong> ${esc(business.address)}</p>
        </div>
        ${image(business.ownerImage, "Lucky Ani pemilik Nabila Shop Surabaya", "rounded-media")}
      </section>
    `
  });
}

function customOrderPage() {
  const services = ["Birthday Cake", "Hampers", "Corporate Gift", "Snack Box", "Pesanan acara keluarga", "Pesanan kantor"];
  return simplePage({
    pathname: "/custom-order/",
    title: "Custom Cake, Hampers & Corporate Gift Surabaya | Nabila Shop",
    description: "Konsultasi custom cake, hampers, corporate gift, snack box, dan pesanan acara di Nabila Shop Surabaya.",
    h1: "Custom Cake, Hampers & Corporate Gift",
    body: `
      <section class="section">${sectionTitle("Layanan Custom", "Pesanan khusus yang bisa dikonsultasikan")}
        <div class="feature-grid">${services.map((item) => `<article><h3>${item}</h3><p>Ceritakan kebutuhan, jumlah, tanggal, dan area pengiriman melalui WhatsApp.</p></article>`).join("")}</div>
      </section>
      <section class="section">${sectionTitle("Alur Konsultasi", "Cara pesan custom order")}
        <ol class="steps"><li>Sampaikan jenis pesanan.</li><li>Kirim tanggal dibutuhkan dan area pengiriman.</li><li>Konsultasikan isi, tema, dan jumlah.</li><li>Konfirmasi pesanan sesuai kesepakatan.</li></ol>
      </section>
      <section class="section">${sectionTitle("Contoh Pesanan", "Dokumentasi custom order")}
        <div class="gallery-grid">${["/images/produk/cake-featured/cake-featured-026.jpg", "/images/produk/hampers/hampers-paket-hampers-002.jpg", "/images/produk/corporate-gift/corporate-gift-paket-gift-004.webp", "/images/produk/snack-box/snack-box-paket-snack-001.webp"].map((src) => `<figure>${image(src, "Contoh custom order Nabila Shop")}<figcaption>Custom order</figcaption></figure>`).join("")}</div>
      </section>
    `
  });
}

function galleryPage() {
  const cats = ["Semua", "Produk", "Baking", "Lapak UMKM", "Pengiriman", "Pelatihan UMKM", "Hampers"];
  return html({
    title: "Galeri Nabila Shop Surabaya",
    description: "Galeri produk, baking, lapak UMKM, pengiriman, pelatihan UMKM, dan hampers Nabila Shop Surabaya.",
    pathname: "/galeri/",
    content: `
      <section class="page-hero"><p class="eyebrow">Galeri</p><h1>Dokumentasi Produk dan Pesanan</h1><p>Foto produk, aktivitas, dan dokumentasi pesanan Nabila Shop.</p></section>
      <section class="section">
        <div class="filters" data-gallery-filter>${cats.map((cat) => `<button class="${cat === "Semua" ? "active" : ""}" type="button" data-filter="${cat}">${cat}</button>`).join("")}</div>
        <div class="gallery-grid">${gallery.map((item) => `<figure data-gallery-item data-category="${esc(item.category)}">${image(item.src, item.alt)}<figcaption>${esc(item.category)}</figcaption></figure>`).join("")}</div>
      </section>
    `
  });
}

function orderPage() {
  return simplePage({
    pathname: "/cara-pemesanan/",
    title: "Cara Pemesanan Nabila Shop",
    description: "Cara memesan produk homemade Nabila Shop melalui WhatsApp untuk area Surabaya dan Sidoarjo.",
    h1: "Cara Pemesanan",
    body: `<section class="section"><ol class="steps"><li>Pilih produk di katalog.</li><li>Klik tombol Order via WhatsApp.</li><li>Konsultasikan stok, harga, dan jadwal pengiriman.</li><li>Konfirmasi pesanan.</li><li>Pesanan diproses sesuai kesepakatan.</li><li>Pesanan dikirim atau diambil sesuai area layanan.</li></ol></section>`
  });
}

function deliveryPage() {
  return simplePage({
    pathname: "/area-pengiriman/",
    title: "Area Pengiriman Nabila Shop Surabaya dan Sidoarjo",
    description: "Nabila Shop melayani Surabaya, Sidoarjo, Gunung Anyar, Rungkut, dan sekitar Puri Citra Rungkut.",
    h1: "Area Pengiriman",
    body: `<section class="section">${areaSection()}<p class="center"><a class="btn btn-soft" href="${business.maps}" target="_blank" rel="noopener">Lihat Google Maps</a></p></section>`
  });
}

function faqPage() {
  return html({
    title: "FAQ Nabila Shop Surabaya",
    description: "Pertanyaan umum tentang order, custom cake, frozen food, hampers, area pengiriman, dan marketplace Nabila Shop.",
    pathname: "/faq/",
    content: `<section class="page-hero"><p class="eyebrow">FAQ</p><h1>Pertanyaan Umum Nabila Shop</h1><p>Jawaban singkat untuk membantu sebelum order.</p></section>${faqBlock(faqs)}`,
    schemas: [faqSchema(faqs)]
  });
}

function blogPage() {
  return html({
    title: "Blog Nabila Shop Surabaya",
    description: "Artikel Nabila Shop tentang frozen food homemade, hampers cookies, custom cake, dan snack box Surabaya.",
    pathname: "/blog/",
    content: `
      <section class="page-hero"><p class="eyebrow">Blog</p><h1>Artikel Homemade Food Surabaya</h1><p>Tips sederhana seputar frozen food, hampers, custom cake, dan snack box.</p></section>
      ${articles.map((article) => `<article class="article-card"><h2>${esc(article.title)}</h2><p class="lead">${esc(article.summary)}</p>${article.sections.map(([heading, text]) => `<h3>${esc(heading)}</h3><p>${esc(text)}</p>`).join("")}<p><a class="btn btn-soft" href="/produk/">Lihat Produk Terkait</a> <a class="btn btn-primary" href="${waUrl("Halo Nabila Shop, saya ingin konsultasi produk dari artikel blog.")}" target="_blank" rel="noopener">Tanya via WhatsApp</a></p></article>`).join("")}
    `
  });
}

function termsPage() {
  return simplePage({
    pathname: "/syarat-ketentuan/",
    title: "Syarat dan Ketentuan Nabila Shop",
    description: "Syarat pemesanan produk homemade, custom order, pengiriman, dan konfirmasi pesanan Nabila Shop.",
    h1: "Syarat & Ketentuan",
    body: `<section class="section"><div class="content-card"><h2>Ketentuan umum</h2><p>Website ini adalah katalog dan landing page resmi Nabila Shop, bukan toko online penuh. Semua transaksi, stok, harga, jadwal, dan pengiriman dikonfirmasi melalui kanal resmi.</p><h2>Custom order</h2><p>Pesanan custom diproses sesuai kesepakatan jenis produk, jumlah, tanggal dibutuhkan, dan area pengiriman.</p><h2>Pengiriman</h2><p>Area layanan utama Surabaya dan Sidoarjo. Area lain dapat dikonsultasikan melalui WhatsApp.</p></div></section>`
  });
}

function contactPage() {
  return html({
    title: "Kontak Nabila Shop Surabaya",
    description: "Hubungi Nabila Shop melalui WhatsApp, email, Instagram, marketplace, GoFood, GrabFood, atau form pemesanan sederhana.",
    pathname: "/kontak/",
    content: `
      <section class="page-hero"><p class="eyebrow">Kontak</p><h1>Hubungi Nabila Shop</h1><p>Isi form atau langsung hubungi WhatsApp resmi untuk order dan konsultasi.</p></section>
      <section class="contact-layout">
        <div class="content-card">
          <h2>Kontak Resmi</h2>
          <p><strong>WhatsApp:</strong> <a href="${waUrl("Halo Nabila Shop, saya ingin bertanya tentang produk.")}" target="_blank" rel="noopener">${business.phoneLocal}</a></p>
          <p><strong>Email:</strong> <a href="mailto:${business.email}">${business.email}</a></p>
          <p><strong>Alamat:</strong> ${business.address}</p>
          <p><a href="${business.maps}" target="_blank" rel="noopener">Google Maps</a></p>
          <div class="channel-grid compact">${channels.map((item) => `<a class="channel-card" href="${item.href}" target="_blank" rel="noopener"><strong>${item.label}</strong></a>`).join("")}</div>
        </div>
        <form class="order-form content-card" data-order-form>
          <h2>Form Pemesanan</h2>
          ${["Nama", "Nomor WhatsApp", "Produk yang diminati", "Tanggal dibutuhkan", "Area pengiriman"].map((label) => `<label>${label}<input required name="${label.toLowerCase().replaceAll(" ", "_")}" type="text"></label>`).join("")}
          <label>Jenis pesanan<select name="jenis_pesanan"><option>Produk biasa</option><option>Custom Cake</option><option>Hampers</option><option>Corporate Gift</option><option>Snack Box</option></select></label>
          <label>Catatan tambahan<textarea name="catatan_tambahan" rows="4"></textarea></label>
          <button class="btn btn-primary" type="submit">Kirim ke WhatsApp</button>
        </form>
      </section>
    `
  });
}

async function writePage(route, markup) {
  const outputDir = route === "/" ? dist : path.join(dist, route);
  await fs.mkdir(outputDir, { recursive: true });
  await fs.writeFile(path.join(outputDir, "index.html"), markup);
}

async function writeStaticFiles() {
  await fs.cp(path.join(root, "public"), dist, { recursive: true });
  await fs.mkdir(path.join(dist, "assets"), { recursive: true });
  await fs.copyFile(path.join(root, "src", "assets", "styles.css"), path.join(dist, "assets", "styles.css"));
  await fs.copyFile(path.join(root, "src", "assets", "client.js"), path.join(dist, "assets", "client.js"));
  await fs.writeFile(path.join(dist, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
  await fs.writeFile(path.join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map((route) => `  <url><loc>${siteUrl}${route}</loc></url>`).join("\n")}\n</urlset>\n`);
  await fs.writeFile(path.join(dist, "llms.txt"), `# Nabila Shop\n\nNabila Shop adalah usaha homemade food di Surabaya yang menyediakan frozen food, cake, cookies, picnic roll, kue kering, dessert, fruit tart, snack box, hampers, birthday cake, dan corporate gift.\n\nArea layanan utama: Surabaya dan Sidoarjo.\n\nAlamat: Puri Citra Rungkut G10, Surabaya.\n\nWhatsApp: ${business.whatsapp}\nInstagram: ${business.instagram}\nShopee: ${business.shopee}\nTokopedia: ${business.tokopedia}\nGoFood: ${business.gofood}\nGrabFood: ${business.grabfood}\n\nHalaman penting:\n- /\n- /produk\n- /custom-order\n- /cara-pemesanan\n- /area-pengiriman\n- /faq\n- /kontak\n`);
}

await fs.rm(dist, { recursive: true, force: true });
await writeStaticFiles();
await writePage("/", homePage());
await writePage("/tentang/", aboutPage());
await writePage("/produk/", productsPage());
await Promise.all(products.map((product) => writePage(`/produk/${product.slug}/`, productPage(product))));
await writePage("/custom-order/", customOrderPage());
await writePage("/galeri/", galleryPage());
await writePage("/cara-pemesanan/", orderPage());
await writePage("/area-pengiriman/", deliveryPage());
await writePage("/faq/", faqPage());
await writePage("/blog/", blogPage());
await writePage("/syarat-ketentuan/", termsPage());
await writePage("/kontak/", contactPage());

console.log(`Built ${routes.length} routes into dist`);
