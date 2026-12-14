import { supabase } from "./supabase.js";

document.addEventListener("DOMContentLoaded", async () => {
    const adminApp = document.getElementById("adminApp");

    if (!adminApp) return;

    const { data: { session }, error } =
        await supabase.auth.getSession();

    if (error || !session) {
        window.location.href = "../login.html";
        return;
    }

    adminApp.style.display = "flex";

    console.log("NOVERASITE Admin berhasil dimuat");
});
