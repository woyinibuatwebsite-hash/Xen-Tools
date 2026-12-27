import { $, esc, show, toast } from "./ui";
import { profile, enrolled, enablePasskey, disablePasskey } from "./profiles";
export function account() {
  const box = $("account");
  box.innerHTML = "<h3>Sidik jari & passkey</h3>";
  if (!profile()) {
    box.innerHTML +=
      '<p>Masuk ke profil lokal bersandi untuk mengaktifkan passkey.</p><button data-act="logout">Ke layar masuk</button>';
    return;
  }
  const active = enrolled();
  box.innerHTML +=
    "<p>Profil " +
    esc(profile().id.slice(10)) +
    " · " +
    (active
      ? "Aktif di browser ini"
      : "Verifikasi dengan sidik jari, wajah, atau PIN perangkat. Perlu dukungan passkey PRF.") +
    '</p><button id="bindKey">' +
    (active ? "Putuskan passkey lokal" : "Aktifkan sidik jari") +
    "</button>";
  $("bindKey").onclick = () => {
    if (active) {
      if (
        confirm(
          "Lepas akses passkey di browser ini? Sandi profil tetap berlaku.",
        )
      ) {
        disablePasskey();
        account();
      }
      return;
    }
    if (!window.PublicKeyCredential)
      return toast("Passkey tidak tersedia di browser ini.");
    show(
      '<h2>Aktifkan passkey</h2><p>Siapkan verifikasi perangkat dua kali untuk membuat dan menguji passkey. Simpan sandi sebagai cadangan.</p><form id="enroll"><label>Sandi profil lokal<input id="verifyLocal" type="password" autocomplete="current-password" required></label><button class="primary">Buat passkey</button><p role="status"></p></form>',
    );
    const f = $("enroll");
    f.onsubmit = async (e) => {
      e.preventDefault();
      const status = f.querySelector("p"),
        btn = f.querySelector("button");
      btn.disabled = true;
      status.textContent = "Menunggu verifikasi…";
      try {
        await enablePasskey(f.querySelector("input").value);
        account();
        if (f.isConnected) $("modal").close();
        toast("Passkey aktif");
      } catch (err) {
        status.textContent =
          err.name === "Error"
            ? err.message
            : "Verifikasi dibatalkan atau tidak didukung.";
      } finally {
        btn.disabled = false;
        f.reset();
      }
    };
  };
}
