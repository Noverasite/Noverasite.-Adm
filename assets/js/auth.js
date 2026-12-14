// =====================================================================
// NOVERASITE - AUTENTIKASI LOGIN ADMIN (SUPABASE AUTH)
// =====================================================================

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./config.js";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

async function loadLoginBrand() {
  try {
    const { data } = await supabase
      .from("company_settings")
      .select("logo_url")
      .eq("id", 1)
      .maybeSingle();

    const logoEl = document.getElementById("loginLogo");
    if (logoEl && data && data.logo_url) {
      logoEl.src = data.logo_url;
    }
  } catch (_) {
    // Gunakan gambar cadangan jika gagal memuat
  }
}

async function checkExistingAdminSession() {
  const {
    data: { session }
  } = await supabase.auth.getSession();

  if (!session || !session.user) return;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", session.user.id)
    .maybeSingle();

  if (profile && profile.role === "admin" && profile.is_active) {
    window.location.replace("./admin/index.html");
  }
}

function setupLoginForm() {
  const form = document.getElementById("loginForm");
  const emailInput = document.getElementById("loginEmail");
  const passwordInput = document.getElementById("loginPassword");
  const submitBtn = document.getElementById("loginSubmitBtn");
  const feedback = document.getElementById("loginFeedback");

  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    feedback.textContent = "";
    feedback.className = "status-msg";

    const email = (emailInput.value || "").trim();
    const password = passwordInput.value || "";

    if (!email || !password) {
      feedback.textContent = "Email dan password wajib diisi.";
      feedback.classList.add("msg-err");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Memeriksa akun...";

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error || !data.user) {
      submitBtn.disabled = false;
      submitBtn.textContent = "Masuk ke Dashboard";
      feedback.textContent = "Login gagal. Periksa kembali email dan password Anda.";
      feedback.classList.add("msg-err");
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role, is_active")
      .eq("id", data.user.id)
      .maybeSingle();

    if (profileError || !profile || profile.role !== "admin" || !profile.is_active) {
      await supabase.auth.signOut();
      submitBtn.disabled = false;
      submitBtn.textContent = "Masuk ke Dashboard";
      feedback.textContent = "Akun ini tidak memiliki hak akses admin yang aktif.";
      feedback.classList.add("msg-err");
      return;
    }

    feedback.textContent = "Login berhasil. Mengalihkan ke Dashboard Admin...";
    feedback.classList.add("msg-ok");
    window.location.replace("./admin/index.html");
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  await loadLoginBrand();
  await checkExistingAdminSession();
  setupLoginForm();
});
