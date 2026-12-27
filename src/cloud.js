import { profile, backup, restore } from "./profiles";
import { $, show } from "./ui";
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export function cloud() {
  const root = $("cloud");
  root.innerHTML = "<h3>Cadangan Supabase</h3>";
  if (!url || !key?.startsWith("sb_publishable_")) {
    root.innerHTML +=
      "<p>Cloud belum dikonfigurasi. Data hanya tersimpan di browser ini.</p>";
    return;
  }
  root.innerHTML +=
    '<p>Satu cadangan terenkripsi per akun. Gunakan sandi profil asal untuk memulihkan ke nama lokal baru. Passkey perlu diaktifkan ulang.</p><div class="row">' +
    (profile() ? '<button id="uploadVault">Cadangkan profil</button>' : "") +
    '<button id="restoreVault">Pulihkan profil</button></div>';
  if (profile()) $("uploadVault").onclick = () => openCloud(true);
  $("restoreVault").onclick = () => openCloud(false);
}
function openCloud(upload) {
  show(
    `<h2>${upload ? "Cadangkan" : "Pulihkan"} profil</h2><form id="cloudLogin"><label>Email Supabase<input required name="email" autocomplete="username" type="email"></label><label>Sandi akun Supabase<input name="password" required type="password" autocomplete="current-password"></label>${upload ? "<p>Cadangan lama akan diganti. Gunakan sandi akun berbeda dari sandi profil lokal.</p>" : '<label>Nama lokal baru<input name="alias" required maxlength="24"></label><label>Sandi profil lokal asal<input name="local" required type="password" autocomplete="off"></label>'}<button class="primary">Masuk & ${upload ? "cadangkan" : "pulihkan"}</button><button type="button" id="signupCloud">Daftar akun cloud</button><p role="status"></p></form>`,
  );
  const f = $("cloudLogin"),
    status = f.querySelector("p[role]");
  $("modal").onclose = () => f.reset();
  $("signupCloud").onclick = () => run(true);
  f.onsubmit = (e) => {
    e.preventDefault();
    run(false);
  };
  async function run(signup) {
    const { email, password, alias, local } = Object.fromEntries(
      new FormData(f),
    );
    if (!email || !password) {
      status.textContent = "Isi email dan sandi akun cloud.";
      return;
    }
    if (
      upload &&
      !signup &&
      !confirm("Ganti cadangan cloud dengan profil ini?")
    )
      return;
    const controls = [...f.elements];
    controls.forEach((b) => (b.disabled = true));
    status.textContent = "Menghubungkan…";
    let db;
    try {
      const { createClient } = await import("@supabase/supabase-js");
      db = createClient(url, key, {
        auth: {
          persistSession: false,
          detectSessionInUrl: false,
          autoRefreshToken: false,
          storageKey: "xen-apk-cloud",
        },
      });
      const { data, error } = signup
        ? await db.auth.signUp({ email, password })
        : await db.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (signup) {
        status.textContent =
          "Cek email untuk konfirmasi jika diperlukan, lalu masuk.";
        return;
      }
      if (!f.isConnected || !$("modal").open) return;
      const table = db.from("xen_apk_backups");
      if (upload) {
        const { error } = await table.upsert({
          owner_id: data.user.id,
          vault: await backup(),
          saved_at: new Date().toISOString(),
        });
        if (error) throw error;
        status.textContent = "Cadangan terenkripsi tersimpan.";
      } else {
        const { data: row, error } = await table
          .select("vault")
          .eq("owner_id", data.user.id)
          .maybeSingle();
        if (error) throw error;
        if (!row) throw Error("Belum ada cadangan.");
        await restore(alias, local, row.vault);
        status.textContent =
          "Profil dipulihkan. Keluar lalu masuk dengan nama lokal baru.";
      }
    } catch (err) {
      status.textContent = err.message || "Koneksi gagal.";
    } finally {
      f.reset();
      controls.forEach((b) => (b.disabled = false));
      await db?.auth.signOut({ scope: "local" }).catch(() => {});
    }
  }
}
