// =====================================================================
// NOVERASITE - LOGIKA HALAMAN CUSTOMER (PUBLIC WEBSITE)
// =====================================================================

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import {
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  formatRupiah,
  formatWhatsappNumber,
  escapeHtml
} from "./config.js";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

let allProducts = [];
let activeCategory = "Semua";
let whatsappNumber = "6281234567890";

function applySettingsToPage(settings) {
  if (!settings) return;

  if (settings.company_name) {
    document.title = `${settings.company_name} — Solusi Administrasi Digital untuk Bisnis yang Lebih Terstruktur`;
    const brandNameEl = document.getElementById("navbarBrandName");
    if (brandNameEl) brandNameEl.textContent = settings.company_name;
  }

  if (settings.logo_url) {
    const navLogo = document.getElementById("navbarLogo");
    const footerLogo = document.getElementById("footerLogo");
    if (navLogo) navLogo.src = settings.logo_url;
    if (footerLogo) footerLogo.src = settings.logo_url;
  }

  const heroTitle = document.getElementById("heroTitle");
  const heroSubtitle = document.getElementById("heroSubtitle");
  const aboutText = document.getElementById("aboutText");
  const visionText = document.getElementById("visionText");
  const missionList = document.getElementById("missionList");

  if (heroTitle && settings.hero_title) heroTitle.textContent = settings.hero_title;
  if (heroSubtitle && settings.hero_subtitle) heroSubtitle.textContent = settings.hero_subtitle;
  if (aboutText && settings.about_text) aboutText.textContent = settings.about_text;
  if (visionText && settings.vision_text) visionText.textContent = settings.vision_text;

  if (missionList && Array.isArray(settings.mission_items) && settings.mission_items.length > 0) {
    missionList.innerHTML = settings.mission_items
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join("");
  }

  whatsappNumber = formatWhatsappNumber(settings.whatsapp_number);

  const emailEl = document.getElementById("contactEmail");
  const igEl = document.getElementById("contactInstagram");
  const waTextEl = document.getElementById("contactWhatsappText");
  const waLinkEl = document.getElementById("contactWhatsappLink");
  const footerEmailEl = document.getElementById("footerEmail");
  const footerIgEl = document.getElementById("footerInstagram");

  if (emailEl && settings.email) emailEl.textContent = settings.email;
  if (igEl && settings.instagram) igEl.textContent = settings.instagram;
  if (waTextEl) waTextEl.textContent = `+${whatsappNumber}`;
  if (waLinkEl) {
    waLinkEl.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
      "Halo NOVERASITE, saya ingin bertanya mengenai layanan administrasi digital."
    )}`;
  }
  if (footerEmailEl && settings.email) footerEmailEl.textContent = `Email: ${settings.email}`;
  if (footerIgEl && settings.instagram) footerIgEl.textContent = `Instagram: ${settings.instagram}`;

  // Pengaturan visibilitas bagian opsional
  const servicesSection = document.getElementById("layanan");
  const catalogSection = document.getElementById("katalog");

  if (servicesSection) {
    servicesSection.classList.toggle("is-hidden", settings.show_services === false);
  }
  if (catalogSection) {
    catalogSection.classList.toggle("is-hidden", settings.show_catalog === false);
  }
}

async function loadCompanySettings() {
  try {
    const { data, error } = await supabase
      .from("company_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      console.warn("Gagal memuat pengaturan perusahaan:", error.message);
      return null;
    }

    applySettingsToPage(data);
    return data;
  } catch (err) {
    console.warn("Error koneksi pengaturan perusahaan:", err);
    return null;
  }
}

async function loadServices() {
  const container = document.getElementById("servicesContainer");
  if (!container) return;

  try {
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error || !data || data.length === 0) return;

    container.innerHTML = data
      .map((srv) => {
        const priceDisplay = srv.price_label
          ? srv.price_label
          : Number(srv.price) > 0
            ? formatRupiah(srv.price)
            : "Konsultasi & Penawaran";

        return `
          <article class="card">
            <h3 class="card-title">${escapeHtml(srv.title)}</h3>
            <p class="card-desc">${escapeHtml(srv.description)}</p>
            <div class="service-price">${escapeHtml(priceDisplay)}</div>
          </article>
        `;
      })
      .join("");
  } catch (err) {
    console.warn("Gagal memuat layanan:", err);
  }
}

function renderCategoryFilters(products) {
  const filterWrap = document.getElementById("categoryFilters");
  if (!filterWrap) return;

  const categories = ["Semua", ...new Set(products.map((p) => p.category).filter(Boolean))];
  if (!categories.includes(activeCategory)) {
    activeCategory = "Semua";
  }

  filterWrap.innerHTML = categories
    .map((cat) => {
      const activeClass = cat === activeCategory ? "active" : "";
      return `<button type="button" class="filter-btn ${activeClass}" data-category="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`;
    })
    .join("");

  filterWrap.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.getAttribute("data-category") || "Semua";
      renderCategoryFilters(allProducts);
      renderProducts();
    });
  });
}

function getAvailabilityBadgeClass(status) {
  if (status === "Tersedia") return "status-tersedia";
  if (status === "Terbatas") return "status-terbatas";
  return "status-habis";
}

function renderProducts() {
  const container = document.getElementById("catalogContainer");
  const searchInput = document.getElementById("catalogSearch");
  if (!container) return;

  const keyword = (searchInput ? searchInput.value : "").trim().toLowerCase();

  const filtered = allProducts.filter((item) => {
    const matchCategory = activeCategory === "Semua" || item.category === activeCategory;
    const matchText =
      !keyword ||
      String(item.name || "").toLowerCase().includes(keyword) ||
      String(item.description || "").toLowerCase().includes(keyword) ||
      String(item.category || "").toLowerCase().includes(keyword);
    return matchCategory && matchText;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="card">
        <p class="card-desc">Belum ada produk atau jasa yang sesuai pada kategori ini.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered
    .map((item) => {
      const img
