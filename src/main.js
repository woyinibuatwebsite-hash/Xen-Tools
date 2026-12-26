import "@fontsource/nunito-sans/latin-700.css";
import "@fontsource/barlow-condensed/latin-900-italic.css";
import "./style.css";
import { $, esc, read, save, icon, toast, button } from "./ui";
import { tools } from "./tools";
import { initPlayer } from "./music";
import { services } from "./services";
const modules = [
  ["ai", "Bot", "XEN AI", "Tanya sesuatu dan simpan percakapan di browser."],
  [
    "music",
    "Music2",
    "Music Center",
    "Putar lagu dari perangkat dan susun playlist.",
  ],
  ["bot", "Plug", "Userbot Manager", "Kelola koneksi bot resmi milikmu."],
  [
    "tools",
    "Wrench",
    "Tools Gateway",
    "36 alat untuk teks, kode, warna, dan produktivitas.",
  ],
  [
    "device",
    "Smartphone",
    "Device Center",
    "Periksa layar, koneksi, izin, dan penyimpanan.",
  ],
  [
    "news",
    "Newspaper",
    "News Center",
    "Baca berita teknologi terbaru dari Indonesia.",
  ],
  [
    "settings",
    "Settings",
    "Settings Center",
    "Atur profil, bahasa, dan preferensi aplikasi.",
  ],
];
const tabs = [
  ["home", "House", "Beranda", "Home"],
  ["menu", "LayoutGrid", "Menu", "Menu"],
  ["device", "Smartphone", "RAT", "RAT"],
  ["tools", "Wrench", "Tools", "Tools"],
  ["theme", "Palette", "Tema", "Theme"],
];
const tiles = (arr) =>
  '<div class="grid">' +
  arr
    .map(
      ([id, k, n]) =>
        '<button class="tile" data-go="' +
        id +
        '">' +
        icon(k) +
        n +
        "</button>",
    )
    .join("") +
  "</div>";
const modal = $("modal");
function show(s, sidebar = false) {
  modal.className = sidebar ? "drawer" : "";
  modal.innerHTML = button("close", "X", "Tutup") + s;
  modal.showModal();
  $("close").onclick = () => modal.close();
}
modal.onclick = (e) => {
  if (e.target === modal && e.clientX > modal.getBoundingClientRect().right)
    modal.close();
};
document.querySelector("header").innerHTML =
  button("burger", "Menu", "Navigasi") +
  '<button data-go="menu" class="logo">XEN <span>APK</span></button><div>' +
  button("zap", "Zap", "Akses cepat") +
  button("help", "Headphones", "Bantuan") +
  button("profile", "User", "Profil") +
  "</div>";
$("burger").onclick = () => {
  show(
    "<h2>XEN APK</h2>" +
      tiles([
        ...tabs,
        ...modules.filter((x) => !tabs.some((t) => t[0] === x[0])),
      ]),
    true,
  );
  modal.querySelector('[data-go="' + active + '"]')?.classList.add("primary");
};
$("zap").onclick = () => show("<h2>Akses cepat</h2>" + tiles(modules));
$("profile").onclick = () => go("settings");
$("help").onclick = () =>
  show(
    '<h2>Pusat bantuan</h2><p>Geser kartu atau tekan panah untuk memilih modul. Catatan, profil dan percakapan disimpan di browser ini. Ekspor catatan sebelum menghapus data situs.</p><h3>Pasang XEN APK</h3><p>Android • menu Chrome → Instal aplikasi atau Tambahkan ke layar utama. iOS • Safari → Bagikan → Tambah ke Layar Utama.</p><a href="https://github.com/woyinibuatwebsite-hash/Xen-Tools/issues" target="_blank" rel="noopener">Laporkan masalah ↗</a>',
  );
let active = "menu",
  slide = 3;
function nav() {
  document.querySelector("nav").innerHTML = tabs
    .map(
      ([id, k, n, en]) =>
        '<button data-go="' +
        id +
        '" ' +
        (active === id ? 'aria-current="page"' : "") +
        "><span>" +
        icon(k) +
        "</span>" +
        (read("lang", "id") === "en" ? en : n) +
        "</button>",
    )
    .join("");
}
function carousel(i) {
  slide = (i + 7) % 7;
  $("deck").innerHTML = [-1, 0, 1]
    .map((d) => {
      let j = (slide + d + 7) % 7,
        [id, k, n, s] = modules[j];
      return (
        '<article class="card pos' +
        d +
        '" ' +
        (d ? 'aria-hidden="true" data-shift="' + d + '"' : "") +
        "><small>0" +
        (j + 1) +
        ' / 07</small><span class="orb">' +
        icon(k) +
        "</span><h2>" +
        n +
        "</h2><p>" +
        s +
        '</p><button class="primary" ' +
        (d ? 'tabindex="-1"' : 'data-go="' + id + '"') +
        ">Buka " +
        n.split(" ")[0] +
        " " +
        icon("ArrowRight") +
        "</button></article>"
      );
    })
    .join("");
  $("counter").textContent = "GESER MENU (" + (slide + 1) + "/7)";
  Array.from($("dots").children).forEach((b, j) =>
    b.setAttribute("aria-pressed", j === slide),
  );
}
$("dots").innerHTML = modules
  .map(
    (m, i) =>
      '<button aria-label="' + m[2] + '" data-slide="' + i + '"></button>',
  )
  .join("");
$("prev").innerHTML = icon("ChevronLeft");
$("next").innerHTML = icon("ChevronRight");
$("prev").onclick = () => carousel(slide - 1);
$("next").onclick = () => carousel(slide + 1);
$("deck").onkeydown = (e) => {
  if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
    carousel(slide + (e.key === "ArrowLeft" ? -1 : 1));
    $("deck").focus();
  }
};
let start;
$("deck").onpointerdown = (e) => {
  start = [e.clientX, e.clientY];
};
$("deck").onpointercancel = () => (start = null);
$("deck").onpointerup = (e) => {
  if (!start) return;
  let dx = e.clientX - start[0];
  if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(e.clientY - start[1]))
    carousel(slide - Math.sign(dx));
  start = null;
};
carousel(slide);
document.querySelector(".quick").innerHTML = tiles([
  modules[1],
  ["notes", "NotebookPen", "Quick Notes"],
]);
function home() {
  $("home").innerHTML =
    "<h1>Halo, " +
    esc(read("name", "Xin")) +
    "!</h1>" +
    tiles([...modules, ["notes", "NotebookPen", "Quick Notes"]]) +
    '<h2>Berita terkini</h2><div id="feed"></div>';
  services("feed");
}
function go(id, push = true) {
  if (![...tabs, ...modules, ["notes"]].some((t) => t[0] === id)) id = "menu";
  if (active === "theme") apply(read("theme", 0));
  modal.close();
  if (push && location.hash !== "#" + id) history.pushState(null, "", "#" + id);
  active = id === "notes" ? "tools" : id;
  document
    .querySelectorAll("main section")
    .forEach((s) => (s.hidden = s.id !== active));
  nav();
  if (active === "menu") clock();
  if (active === "tools") tools(id === "notes" ? 30 : -1);
  if (id === "theme") themes();
  if (id === "settings") settings();
  if (id === "home") home();
  if (id === "device") device();
  if (["news", "bot", "ai"].includes(id)) services(id);
  window.scrollTo(0, 0);
}
window.onpopstate = () => go(location.hash.slice(1), false);
document.addEventListener("click", (e) => {
  let b = e.target.closest("button,[data-shift]");
  if (!b) return;
  if (read("sound", false) && navigator.userActivation?.isActive) clickTone();
  let d = b.closest("[data-shift]")?.dataset || b.dataset;
  if (d.go) go(d.go);
  if (d.tool) {
    modal.close();
    tools(+d.tool);
    scrollTo(0, 0);
  }
  if (d.slide) carousel(+d.slide);
  if (d.shift) carousel(slide + Number(d.shift));
});
let ctx;
function clickTone() {
  try {
    ctx ??= new AudioContext();
    let o = ctx.createOscillator(),
      g = ctx.createGain();
    g.gain.value = 0.025;
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.045);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.05);
  } catch {}
}
function clock() {
  let now = new Date(),
    h = now.getHours(),
    lang = read("lang", "id"),
    date = (o) => now.toLocaleDateString(lang, o);
  $("time").innerHTML =
    icon("Clock") +
    "<div><strong>" +
    now.toTimeString().slice(0, 8) +
    "</strong><small>" +
    (lang === "id"
      ? ["Malam", "Pagi", "Siang", "Sore", "Malam"]
      : ["Night", "Morning", "Afternoon", "Evening", "Night"])[
      h < 5 ? 0 : h < 11 ? 1 : h < 15 ? 2 : h < 19 ? 3 : 4
    ] +
    " · " +
    esc(
      new Intl.DateTimeFormat(lang, { timeZoneName: "short" })
        .formatToParts(now)
        .find((t) => t.type === "timeZoneName")?.value || "",
    ) +
    "</small></div>";
  $("date").innerHTML =
    icon("CalendarDays") +
    "<div><strong>" +
    date({ weekday: "long" }) +
    "</strong><small>" +
    date({ day: "numeric", month: "long", year: "numeric" }) +
    "</small></div>";
}
function status() {
  let ok = navigator.onLine;
  $("hub").textContent = ok ? "XEN SYSTEM HUB" : "XEN • OFFLINE";
  $("hub").classList.toggle("off", !ok);
  $("checks").innerHTML = ["XEN Infrastructure", "XEN System", "Full Features"]
    .map(
      (s, i) =>
        '<span title="' +
        ["Koneksi menurut browser", "7 modul", "36 tools lokal"][i] +
        '">' +
        icon(i === 0 && !ok ? "CloudOff" : "Check") +
        s +
        "</span>",
    )
    .join("");
}
for (let k of ["online", "offline"])
  window.addEventListener(k, () => {
    status();
    if (active === "device") device();
  });
clock();
status();
setInterval(() => {
  if (active === "menu" && !document.hidden) clock();
}, 1000);
const options = [
  "One Piece Ocean",
  "Cyber Neon",
  "Purple Galaxy",
  "AMOLED Black",
  "Sunset Adventure",
  "Comic Red",
  "Cyber Green",
];
function apply(i) {
  document.body.dataset.theme = i;
  document.body.classList.toggle("still", read("reduce", false) || i === 3);
  document.body.classList.toggle("static", !read("anim", true));
  document.body.classList.toggle("dust", read("particles", true) && i !== 3);
  $("profile").textContent = read("avatar", "⚓");
}
function themes() {
  let old = read("theme", 0);
  $("theme").innerHTML =
    '<h1>Theme Center</h1><div class="grid">' +
    options
      .map(
        (n, i) =>
          '<button data-theme="' +
          i +
          '" class="themeOpt"><i></i>' +
          n +
          "</button>",
      )
      .join("") +
    '</div><div class="card"><h3 id="preview"></h3><button class="primary" id="apply">Terapkan tema</button> <button id="cancel">Batal</button></div>' +
    prefs();
  function preview(i) {
    apply(i);
    $("preview").textContent = "Pratinjau • " + options[i];
    $("apply").onclick = () => {
      if (save("theme", i)) {
        old = i;
        toast("Tema tersimpan");
      }
    };
  }
  $("theme")
    .querySelectorAll(".themeOpt")
    .forEach((b, i) => (b.onclick = () => preview(i)));
  $("cancel").onclick = () => preview(old);
  preview(old);
  bindPrefs();
}
function prefs() {
  return (
    '<div class="card">' +
    Object.entries({
      anim: "Animasi latar",
      particles: "Partikel",
      reduce: "Kurangi gerakan",
      sound: "Suara tombol",
    })
      .map(
        ([k, n]) =>
          '<label><input type="checkbox" data-pref="' +
          k +
          '" ' +
          (read(k, ["anim", "particles"].includes(k)) ? "checked" : "") +
          ">" +
          n +
          "</label>",
      )
      .join("") +
    "</div>"
  );
}
function bindPrefs() {
  document.querySelectorAll("[data-pref]").forEach(
    (b) =>
      (b.onchange = () => {
        save(b.dataset.pref, b.checked);
        apply(read("theme", 0));
      }),
  );
}
function settings() {
  $("settings").innerHTML =
    '<h1>Profil & pengaturan</h1><div class="card"><div class="avatar">' +
    esc(read("avatar", "⚓")) +
    '</div><label>Nama lokal<input id="username" maxlength="28" value="' +
    esc(read("name", "Xin")) +
    '"></label><label>Avatar<select id="avatar">' +
    ["⚓", "🧭", "🏴‍☠️", "🐳", "🌊", "🌴"]
      .map((a) => "<option>" + a + "</option>")
      .join("") +
    '</select></label><label>Bahasa navigasi dan tanggal<select id="lang"><option value="id">Indonesia</option><option value="en">English</option></select></label><button class="primary" id="store">Simpan profil</button> <button data-go="theme">Tema</button></div>' +
    prefs() +
    '<div class="card"><h3>Catatan</h3><button id="export">Ekspor TXT</button><label>Impor TXT (tambahkan)<input id="import" type="file" accept=".txt"></label><button id="clear">Bersihkan cache</button> <button id="resetPrefs">Reset preferensi</button><p>XEN APK Ultimate 10.0 • PWA lokal</p></div>';
  $("avatar").value = read("avatar", "⚓");
  $("lang").value = read("lang", "id");
  $("store").onclick = () => {
    if (
      save("name", $("username").value.trim() || "Xin") &&
      save("lang", $("lang").value) &&
      save("avatar", $("avatar").value)
    ) {
      apply(read("theme", 0));
      nav();
      clock();
      settings();
      toast("Profil tersimpan");
    }
  };
  $("export").onclick = () => {
    let a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([read("notes", "")], { type: "text/plain" }),
    );
    a.download = "xen-notes.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  };
  $("import").onchange = async (e) => {
    let f = e.target.files[0];
    if (f && f.size <= 200000 && f.name.endsWith(".txt")) {
      if (
        save(
          "notes",
          [read("notes", ""), await f.text()].filter(Boolean).join("\n"),
        )
      )
        toast("Catatan ditambahkan");
    } else toast("Pilih TXT hingga 200 KB");
  };
  $("clear").onclick = async () => {
    try {
      for (let k of await caches.keys())
        if (k.startsWith("xen10-")) await caches.delete(k);
      navigator.serviceWorker?.controller?.postMessage("recache");
      toast("Cache dibersihkan. Aset dimuat ulang saat online.");
    } catch {
      toast("Cache tidak tersedia");
    }
  };
  $("resetPrefs").onclick = () => {
    for (let k of ["lang", "theme", "anim", "particles", "reduce", "sound"])
      localStorage.removeItem("x10-" + k);
    apply(0);
    nav();
    settings();
    toast("Preferensi direset");
  };
  bindPrefs();
}
let sessions = [new Date().toLocaleString(), ...read("sessions", [])].slice(
  0,
  6,
);
save("sessions", sessions);
async function device() {
  let info = {
    Browser: navigator.userAgent,
    Layar: screen.width + " × " + screen.height,
    Bahasa: navigator.language,
    Sentuhan: navigator.maxTouchPoints,
    "CPU logis": navigator.hardwareConcurrency,
    Jaringan: navigator.onLine
      ? navigator.connection?.effectiveType || "Tersambung"
      : "Offline",
    "DOM siap":
      Math.round(
        performance.getEntriesByType("navigation")[0]?.domInteractive || 0,
      ) + " ms",
  };
  $("device").innerHTML =
    '<h1>Device Center</h1><div class="card">Memeriksa browser…</div>';
  await Promise.all(
    [
      [
        "Baterai",
        async () =>
          Math.round((await navigator.getBattery()).level * 100) + "%",
      ],
      [
        "Penyimpanan situs",
        async () => {
          let s = await navigator.storage.estimate();
          return (
            (s.usage / 1048576).toFixed(2) +
            " / " +
            Math.round(s.quota / 1048576) +
            " MB"
          );
        },
      ],
      ...["camera", "microphone", "geolocation", "notifications"].map(
        (name) => [
          name,
          async () => (await navigator.permissions.query({ name })).state,
        ],
      ),
    ].map(async ([k, f]) => {
      try {
        info[k] = await f();
      } catch {
        info[k] = "Tidak didukung";
      }
    }),
  );
  let reg = read("register", false);
  $("device").innerHTML =
    '<h1>Device Center</h1><div class="card"><h2>Browser ini</h2><p>Pendaftaran lokal untuk perangkat ini. Ubah izin lewat pengaturan situs di browser.</p><button class="primary" id="register">' +
    (reg ? "Hapus pendaftaran" : "Daftarkan browser ini") +
    '</button> <button id="refresh">Refresh</button>' +
    Object.entries(info)
      .map(
        ([k, v]) =>
          "<p>" + k + "<br><b>" + esc(v ?? "Tidak tersedia") + "</b></p>",
      )
      .join("") +
    '</div><div class="card"><h3>Sesi lokal</h3>' +
    sessions.map((s) => "<p>" + esc(s) + "</p>").join("") +
    "</div>";
  $("register").onclick = () => {
    save("register", !reg);
    device();
  };
  $("refresh").onclick = device;
}
let legacy;
try {
  legacy = localStorage.getItem("xen-theme");
} catch {}
if (read("theme", null) === null)
  save(
    "theme",
    {
      "#b68cff": 2,
      "#b38aff": 2,
      "#45e7aa": 6,
      "#3ce9a5": 6,
      "#ff9c61": 4,
      "#ff9e61": 4,
    }[legacy] || 0,
  );
apply(read("theme", 0));
initPlayer();
go(location.hash.slice(1), false);
if (
  !matchMedia("(prefers-reduced-motion:reduce)").matches &&
  !read("reduce", false)
) {
  $("intro").hidden = false;
  const end = () => ($("intro").hidden = true);
  $("skip").onclick = end;
  setTimeout(end, 2200);
  window.addEventListener(
    "load",
    () => (document.querySelector("progress").value = 2),
  );
}
if ("serviceWorker" in navigator && !import.meta.env.DEV)
  navigator.serviceWorker
    .register("/sw.js")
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
