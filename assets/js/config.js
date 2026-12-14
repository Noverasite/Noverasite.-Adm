// =====================================================================
// NOVERASITE - KONFIGURASI SUPABASE BARU
// Ganti nilai SUPABASE_URL dan SUPABASE_PUBLISHABLE_KEY dengan milik
// project Supabase baru Anda (jangan gunakan service_role key).
// =====================================================================

export const SUPABASE_URL = "ISI_PROJECT_URL_SUPABASE_ANDA";
export const SUPABASE_PUBLISHABLE_KEY = "ISI_PUBLISHABLE_OR_ANON_KEY_SUPABASE_ANDA";
export const STORAGE_BUCKET = "noverasite-media";

export function formatRupiah(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(num);
}

export function formatWhatsappNumber(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "6281234567890";
  if (digits.startsWith("0")) return "62" + digits.slice(1);
  return digits;
}

export function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
