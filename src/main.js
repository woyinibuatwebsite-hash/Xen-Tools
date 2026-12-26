import "@fontsource/nunito-sans/latin-600.css";
import "@fontsource/nunito-sans/latin-700.css";
import "@fontsource/nunito-sans/latin-900.css";
import "@fontsource/barlow-condensed/latin-900-italic.css";
import "@fontsource/rajdhani/latin-700.css";
import "@fontsource/audiowide/latin-400.css";
import "@fontsource/rye/latin-400.css";
import "@fontsource/bangers/latin-400.css";
import "./style.css";
import "./entry.css";
import "./shell.css";
import "./home.css";
import "./deck.css";
import "./tools.css";
import "./theme.css";
import {
  $,
  icon,
  read,
  save,
  toast,
  show,
  avatar,
  link,
  button,
  esc,
} from "./ui";
import { intro } from "./entry";
import { initPlayer } from "./music";
import { modules, devices, clock, carousel } from "./carousel";
import { services } from "./services";
import { home } from "./home";
import { tools, categories, detail, leave } from "./tools";
import { settings, themes, apply } from "./theme";
import { finishWrites } from "./profiles";
const tabs = [
  ["home", "House", "Beranda", "Home"],
  ["menu", "LayoutGrid", "Menu"],
  ["device", "RadioTower", "RAT"],
  ["tools", "Wrench", "Tools"],
  ["theme", "Palette", "Tema", "Theme"],
];
const links = [
  ["music", "Music2", "XEN Music"],
  ["news", "Newspaper", "Berita"],
  ["settings", "Settings", "Pengaturan"],
  ["notes", "NotebookPen", "Catatan"],
  ["guide", "BookOpen", "Pusat Guide"],
  ["tutorial", "GraduationCap", "Tutorial"],
];
const ids = new Set(
  [...tabs, ...modules, ...links, ...devices, ...categories, ["stats"]].map(
    (a) => a[0],
  ),
);
let active = "",
  started = false,
  ctx;
const header = document.querySelector("header"),
  nav = document.querySelector("nav");
header.innerHTML =
  button("burger", "Menu", "Navigasi") +
  '<button id="logo" data-go="home" aria-label="XEN APK"><img loading="lazy" src="/mark.webp" alt=""></button><div class="bar">' +
  button("quick", "Rocket", "Akses cepat") +
  button("support", "Headset", "Bantuan") +
  '<button id="profile" data-go="settings" aria-label="Profil"></button></div>';
const options = (list) =>
  list
    .map(
      ([id, k, n]) =>
        `<button class="${active === id ? "primary" : ""}" data-go="${id}">${icon(k)}${n}</button>`,
    )
    .join("");
$("burger").onclick = () =>
  show(
    "<h2>XEN APK</h2>" +
      options([...tabs, ...links]) +
      '<button data-act="logout">' +
      icon("LogOut") +
      "Kembali ke pintu</button>",
    true,
  );
$("quick").onclick = () =>
  show(
    '<h2>Akses cepat</h2><div class="grid">' +
      options([...modules, links[0], links[3], tabs[3]]) +
      "</div>",
  );
$("support").onclick = () =>
  show(
    "<h2>Pusat bantuan</h2><p>Pilih kategori di Tools atau geser kartu di Menu. Tekan ikon profil untuk ganti nama atau keluar.</p><h3>Pasang di HP</h3><p>Di Chrome Android, buka menu lalu pilih Instal aplikasi atau Tambahkan ke layar utama. Di Safari iOS, buka Bagikan lalu Tambah ke Layar Utama.</p>" +
      link(
        "https://github.com/woyinibuatwebsite-hash/Xen-Tools/issues",
        "Laporkan masalah",
      ),
  );
function renderNav() {
  $("profile").innerHTML = avatar();
  const tab = tabs.some((a) => a[0] === active)
    ? active
    : devices.some((a) => a[0] === active)
      ? "device"
      : categories.some((a) => a[0] === active)
        ? "tools"
        : modules.some((a) => a[0] === active)
          ? "menu"
          : "home";
  nav.innerHTML = tabs
    .map(
      ([id, k, n, en]) =>
        `<button data-go="${id}" ${id === tab ? 'aria-current="page"' : ""}><span>${icon(k)}</span>${read("lang", "id") === "en" && en ? en : n}</button>`,
    )
    .join("");
}
function go(id, push = true) {
  if (!ids.has(id)) id = "home";
  $("modal").close();
  if ($("detail").childElementCount) {
    leave();
    $("detail").replaceChildren();
  }
  if (push && location.hash !== "#" + id) history.pushState(null, "", "#" + id);
  active = id;
  const page = $(id)?.matches("main>section") ? id : "detail";
  const mainTab = tabs.some((a) => a[0] === id);
  $("app").toggleAttribute("data-sub", !mainTab);
  document
    .querySelectorAll("main section")
    .forEach((el) => (el.hidden = el.id !== page));
  $("music").classList.remove("full");
  $("full").innerHTML = icon("Maximize");
  renderNav();
  if (id === "home") home();
  if (id === "menu" || id === "device") carousel(id);
  if (id === "theme") themes();
  if (id === "settings") settings(renderNav);
  if (id === "tools") tools();
  if (["ai", "chat", "news", "bot"].includes(id)) services(id);
  if (page === "detail") {
    if (categories.some((a) => a[0] === id))
      save(
        "activity",
        [
          { id, when: new Date().toLocaleString("id-ID") },
          ...read("activity", []),
        ].slice(0, 30),
      );
    detail(id, go);
  }
  window.scrollTo(0, 0);
}
function sound() {
  try {
    ctx ??= new AudioContext();
    const o = ctx.createOscillator(),
      g = ctx.createGain();
    g.gain.value = 0.02;
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.05);
  } catch {}
}
window.onpopstate = () => {
  if (started) go(location.hash.slice(1), false);
};
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button");
  if (!b || !started) return;
  if (read("sound", false)) sound();
  if (b.dataset.go) go(b.dataset.go);
  if (b.dataset.act === "ratGuide")
    show(
      '<h2>Device Center</h2><p>Geser untuk memilih pemeriksaan, lalu tekan Buka menu. XEN RAT menampilkan data browser yang sedang kamu pakai. Izin kamera, lokasi, dan mikrofon hanya dibaca statusnya.</p><button class="primary" data-go="phone">Periksa perangkat</button>',
    );
  if (b.dataset.act === "logout") {
    await finishWrites();
    history.replaceState(null, "", "/");
    location.reload();
  }
});
function status() {
  document.body.classList.toggle("offline", !navigator.onLine);
  if (active === "menu") clock();
  if (active === "home")
    document.querySelector(".net").innerHTML =
      icon("Wifi") + (navigator.onLine ? "Terhubung" : "Offline");
}
for (const event of ["online", "offline"]) addEventListener(event, status);
setInterval(() => {
  if (!document.hidden && active === "menu") clock();
}, 1000);
document.body.classList.toggle("still", read("reduce", false));
document.body.classList.toggle("noDust", !read("particles", true));
const bindPlayer = initPlayer();
intro(() => {
  started = true;
  apply();
  save(
    "sessions",
    [new Date().toLocaleString("id-ID"), ...read("sessions", [])].slice(0, 8),
  );
  go(location.hash.slice(1), false);
  status();
}, bindPlayer);
if ("serviceWorker" in navigator && !import.meta.env.DEV)
  navigator.serviceWorker
    .register("/sw.js", { updateViaCache: "none" })
    .then((reg) => {
      function notify() {
        if (!reg.waiting || !reg.active || !navigator.serviceWorker.controller)
          return;
        $("update").hidden = false;
        $("update").onclick = () => {
          navigator.serviceWorker.oncontrollerchange = () => location.reload();
          reg.waiting.postMessage("update");
        };
      }
      notify();
      reg.onupdatefound = () => {
        let w = reg.installing;
        if (w)
          w.onstatechange = () => {
            if (w.state === "installed") notify();
          };
      };
    })
    .catch(() => toast("Mode offline tidak tersedia"));
