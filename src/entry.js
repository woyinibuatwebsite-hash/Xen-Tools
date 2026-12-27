import { $, icon, read, reduced, show, button } from "./ui";
import { unlock, fingerprint } from "./profiles";
export function intro(enter, bindPlayer) {
  const entry = $("entry");
  let timer;
  function draw(stage, html) {
    clearTimeout(timer);
    entry.className = stage;
    entry.innerHTML = html;
    window.scrollTo(0, 0);
  }
  function door() {
    draw(
      "entrance",
      `<div class="dust"></div><button id="doors" aria-label="Ketuk pintu Xen-Apk"><span>XEN</span><i></i><i></i></button>
   <button id="knock">KETUK PINTU</button><button id="skipDoor">Lewati intro ${icon("ChevronRight")}</button>`,
    );
    function open() {
      if ($("doors").disabled) return;
      $("doors").disabled = true;
      entry.classList.add("open");
      if (reduced()) letter();
      else timer = setTimeout(letter, 1450);
    }
    $("knock").onclick = $("doors").onclick = open;
    $("skipDoor").onclick = () => login();
  }
  function letter() {
    draw(
      "entrance",
      `<article class="letter"><small>CATATAN PEMBUKA</small><b>XEN</b>
  <h1>Selamat datang di<br>Xen-Apk</h1>
  <p>Dari balik pintu ini, petualanganmu dimulai. Geser kartu di Menu untuk menjelajahi tujuh modul atau buka Tools untuk memilih dari 18 kategori.</p>
  <aside>${icon("Anchor")} <span>Pilih gaya laut biru atau ubah seluruh dunia jadi komik lewat tab Tema.</span></aside>
  <p>Profil dan catatan tersimpan di browser ini. Pakai mode tamu kalau mau langsung menjelajah.</p>
  <p>— Tim XEN</p><button id="proceed">OKE, LANJUT ${icon("ArrowRight")}</button></article>`,
    );
    $("proceed").onclick = () => login();
  }
  function login(create = false, name = "") {
    draw(
      "gate",
      `<article class="panel"><div class="cap">${button("again", "ArrowLeft", "Kembali ke pintu")} Xen-Apk Gate <small>v10.0</small></div>
  <div class="flag"><img src="/mark.webp" alt=""><div><h1>XEN-APK</h1><b>THE OCEAN GATE</b><small>YOUR CREW. YOUR WORLD.</small></div></div>
  <form id="login"><div class="rule">${create ? "BUAT PROFIL" : "PROFIL LOKAL"}</div>
  <label>Username<span>${icon("User")}<input id="uname" placeholder="Nama profil" pattern="[A-Za-z0-9_.\\-]{2,24}" title="2–24 huruf, angka, titik, garis atau garis bawah" required maxlength="24" autocomplete="username"></span></label>
  <label>Password<span>${icon("Lock")}<input type="password" id="pwd" placeholder="Minimal 8 karakter" minlength="8" maxlength="128" autocomplete="${create ? "new" : "current"}-password" required><button type="button" id="reveal" aria-label="Lihat sandi">${icon("Eye")}</button></span></label>
  <button type="button" class="minor" id="forgot">${create ? "Tersimpan di perangkat ini" : "Lupa password?"}</button>
  <p id="error" role="alert"></p>
  <button class="primary" id="submit">${icon("ArrowRight")} ${create ? "BUAT & MASUK" : "ENTER WORLD"}</button></form>
  <div class="rule">ATAU LANJUT DENGAN</div>
  <div class="twins"><button id="swap">${icon(create ? "KeyRound" : "UserPlus")} ${create ? "Masuk" : "Buat profil"}</button><button id="guest">${icon("Ship")} Tamu</button></div>
  ${create ? "" : '<button type="button" class="biometric" id="biometric">' + icon("Fingerprint") + " Sidik jari / Passkey</button>"}
  <button id="assist">${icon("Headset")} Bantuan masuk</button></article>`,
    );
    $("uname").value = name;
    $("again").onclick = door;
    $("swap").onclick = () => login(!create, $("uname").value);
    $("guest").onclick = welcome;
    $("assist").onclick = $("forgot").onclick = () =>
      show(
        "<h2>Profil di browser ini</h2><p>Pilih Buat profil, isi nama 2–24 karakter dan sandi baru minimal 8 karakter. Gunakan sandi khusus untuk Xen-Apk.</p><p>Data profil dienkripsi di perangkat ini. Sandi tidak dapat dipulihkan. Kalau lupa, buat profil baru dengan nama lain atau masuk sebagai tamu. Data tamu tersimpan terpisah tanpa sandi.</p>",
      );
    $("reveal").onclick = () => {
      let reveal = $("pwd").type === "password";
      $("pwd").type = reveal ? "text" : "password";
      $("reveal").innerHTML = icon(reveal ? "EyeOff" : "Eye");
      $("reveal").setAttribute(
        "aria-label",
        reveal ? "Sembunyikan sandi" : "Lihat sandi",
      );
    };
    if ($("biometric")) $("biometric").onclick = (e) => loginAction(e, true);
    $("login").onsubmit = (e) => loginAction(e, false);
    async function loginAction(e, useKey) {
      e.preventDefault();
      let buttons = [...entry.querySelectorAll("button")];
      buttons.forEach((b) => (b.disabled = true));
      $("error").textContent = "Membuka profil…";
      try {
        if (useKey) {
          if (!$("uname").reportValidity())
            throw Error("Isi username profil lokal.");
          await fingerprint($("uname").value);
        } else await unlock($("uname").value, $("pwd").value, create);
        welcome();
      } catch (err) {
        $("error").textContent =
          useKey && err.name !== "Error"
            ? "Verifikasi gagal atau dibatalkan. Gunakan sandi."
            : err.message;
        buttons.forEach((b) => (b.disabled = false));
      }
    }
  }
  function welcome() {
    if (reduced()) return music();
    draw(
      "sailing",
      `<div class="dust"></div><div class="flagship"><h1>XEN APK</h1><span>✦ &nbsp; OCEAN ADVENTURE &nbsp; ✦</span></div><button id="lewat">Lewati ${icon("ChevronRight")}</button>`,
    );
    $("lewat").onclick = music;
    timer = setTimeout(music, 2200);
  }
  function music() {
    draw(
      "musicGate",
      `<div class="banner"><small>✦ &nbsp; SELAMAT DATANG DI XEN &nbsp; ✦</small><h1>XEN MUSIC</h1></div>
    <div class="turntable"><div class="record"><img src="/mark.webp" alt=""></div><div class="needle"></div></div>
    <div class="trackstate">${icon("Headphones")} <span id="selected">XEN AUDIO · SIAP MEMUTAR</span></div>
    <button id="introOriginal">${icon("Play")} Layar Malam · XEN APK <small>0:32</small></button><div id="gateControls" hidden>${button("introBack", "SkipBack", "Sebelumnya")}${button("introPlay", "Play", "Putar")}${button("introNext", "SkipForward", "Berikutnya")}</div>
    <div class="foot"><form id="gateQuery"><div class="query">${icon("Music2")}<input id="gateSearch" aria-label="Cari di lagu yang kamu pilih" placeholder="Cari judul lagu atau nama artis…" type="search"><button type="button" id="choose" aria-label="Tambah lagu dari perangkat">${icon("FolderOpen")}</button></div><button id="gateFind">${icon("Play")} CARI & PUTAR</button></form>
    <button id="launch" class="primary">${icon("LayoutGrid")} MASUK KE DASHBOARD</button>
    <button id="silence">LEWATI MUSIK</button></div>`,
    );
    bindPlayer();
    $("silence").onclick = () => {
      $("audio").pause();
      done();
    };
    $("launch").onclick = done;
  }
  function done() {
    draw("", "");
    entry.hidden = true;
    $("app").hidden = false;
    enter();
  }
  door();
}
