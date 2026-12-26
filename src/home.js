import { $, read, esc, icon, avatar, online, link } from "./ui";
import { services } from "./services";
import { profile } from "./profiles";
export const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");
export const balance = () =>
  read("ledger", []).reduce((n, it) => n + it.amount, 0);
export function home() {
  const name = esc(read("name", "Tamu")),
    sessions = read("sessions", []);
  $("home").innerHTML =
    `<div class="billboard" tabindex="0" role="region" aria-label="Sorotan XEN">
 <button data-go="menu"><img src="/mark.webp" alt="XEN APK • Buka Menu"></button>
 <button data-go="tools"><b>TOOLS GATEWAY</b><small>Jelajahi 18 kategori →</small></button>
 <button data-go="theme"><b>XEN 3D COMIC</b><small>Pilih tema →</small></button></div>
 <div class="heroDots dots">${[1, 2, 3].map((n) => `<button aria-label="Sorotan ${n}"></button>`).join("")}</div>
 <div class="divider">${icon("Cloud")} XEN ${icon("Cloud")}</div>
 <button class="adventure" data-go="game"><span>✦ &nbsp; XEN-APK <small>OCEAN QUEST</small></span><div class="bar">${icon("Compass")}<div><b>MASUK DUNIA XEN</b><small>Temukan pasangan kartu</small><em>ANIME</em><em>MEMORY</em></div><strong>GO ${icon("ArrowRight")}</strong></div></button>
 <button class="crewCard" data-go="settings"><div class="bar"><span class="face">${avatar()}</span><div><small>Selamat datang,</small><b>${name} <i>★</i></b><small class="status">${profile() ? "Profil lokal" : "Tamu"}</small></div><small class="net">${icon("Wifi")} ${online()}</small></div>
 <div class="stats"><span>${icon("Server")} <small>Perangkat<b>${screen.width} × ${screen.height}</b></small></span><span>${icon("Clock")} <small>Waktu lokal<b>${new Date().toTimeString().slice(0, 5)}</b></small></span></div>
 <div class="counts">${[
   ["Ship", sessions.length, "Sesi terbaru"],
   ["LayoutGrid", 7, "Modul"],
   ["Wrench", 18, "Kategori"],
 ]
   .map(
     ([k, value, label]) =>
       `<div>${icon(k)}<b>${value}</b><small>${label}</small></div>`,
   )
   .join("")}</div></button>
 <button class="stripe" data-go="wallet">${icon("Wallet")} <span><small>DOMPET XEN</small>${rupiah(balance())}</span>${icon("ChevronRight")}</button>
 <button class="stripe" data-go="stats">${icon("TrendingUp")} <span>STATISTIK XEN<small>Aktivitas dan riwayat lokal</small></span>${icon("ChevronRight")}</button>
 <div class="grid homeGrid">${[
   ["guide", "BookOpen", "PUSAT GUIDE"],
   ["tutorial", "GraduationCap", "TUTORIAL"],
   ["music", "Music2", "MUSIK"],
   ["device", "Smartphone", "DEVICE"],
 ]
   .map(
     ([id, k, n]) =>
       `<button data-go="${id}">${icon(k)}${n}${icon(k)}</button>`,
   )
   .join("")}</div>
 <div class="split newsHead">${icon("Newspaper")} BERITA TERKINI <button data-go="news">Semua →</button></div><div id="feed"></div>
 <div class="connect"><h2>${icon("Zap")} CONNECT WITH XEN</h2><div class="row">${link("https://github.com/woyinibuatwebsite-hash/Xen-Tools", "GitHub")}${link("https://www.xinai.my.id/#ai", "XEN AI")}</div><small>XEN APK • Ultimate 10.0</small></div>`;
  let banner = document.querySelector(".billboard"),
    dots = [...document.querySelectorAll(".heroDots button")];
  function update() {
    dots.forEach((b, i) =>
      b.setAttribute(
        "aria-current",
        Math.round(banner.scrollLeft / banner.clientWidth) === i,
      ),
    );
  }
  dots.forEach(
    (b, i) =>
      (b.onclick = () =>
        banner.scrollTo({
          left: i * banner.clientWidth,
          behavior: document.body.classList.contains("still")
            ? "instant"
            : "smooth",
        })),
  );
  banner.onscroll = update;
  update();
  services("feed");
}
