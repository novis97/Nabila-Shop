const nav = document.querySelector("[data-nav]");
const toggle = document.querySelector("[data-menu-toggle]");

toggle?.addEventListener("click", () => {
  nav?.classList.toggle("open");
});

document.querySelectorAll("[data-filter-group] button").forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    document.querySelectorAll("[data-filter-group] button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    document.querySelectorAll("[data-product-card]").forEach((card) => {
      const show = filter === "Semua Produk" || card.dataset.category === filter;
      card.hidden = !show;
    });
  });
});

document.querySelectorAll("[data-gallery-filter] button").forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    document.querySelectorAll("[data-gallery-filter] button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    document.querySelectorAll("[data-gallery-item]").forEach((item) => {
      const show = filter === "Semua" || item.dataset.category === filter;
      item.hidden = !show;
    });
  });
});

document.querySelector("[data-order-form]")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const lines = [
    "Halo Nabila Shop, saya ingin order/konsultasi pesanan.",
    "",
    `Nama: ${form.get("nama") || "-"}`,
    `Nomor WhatsApp: ${form.get("nomor_whatsapp") || "-"}`,
    `Produk: ${form.get("produk_yang_diminati") || "-"}`,
    `Jenis pesanan: ${form.get("jenis_pesanan") || "-"}`,
    `Tanggal dibutuhkan: ${form.get("tanggal_dibutuhkan") || "-"}`,
    `Area pengiriman: ${form.get("area_pengiriman") || "-"}`,
    `Catatan: ${form.get("catatan_tambahan") || "-"}`
  ];
  window.open(`https://wa.me/62817374821?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
});
