import { cloud } from "./cloud";
import { account } from "./account";
import {
  $,
  read,
  save,
  icon,
  esc,
  avatar,
  toast,
  download,
  reduced,
} from "./ui";
const original = [
  ["Ocean", "#f5f8fc", "#287bc1", "#ffffff", "#15283d"],
  ["Cyber Neon", "#030e19", "#077b98", "#112439", "#a5faff"],
  ["Galaxy", "#1b1035", "#7e47d0", "#2e1d4f", "#f3eaff"],
  ["AMOLED", "#000000", "#252529", "#101014", "#f7fafe"],
  ["Sunset", "#fff3de", "#ca532d", "#fffaf0", "#351e31"],
  ["Emerald", "#061f22", "#087468", "#10322d", "#c1ffef"],
];
const comic = [
  ["Classic", "#fcf4df", "#e6392e", "#ffd93d", "#1c1c1c"],
  ["Cyberpunk", "#fff0f8", "#c8128d", "#00e3ff", "#1e1134"],
  ["Marine", "#edfbff", "#2864ee", "#43efac", "#102033"],
];
function palette(isComic) {
  return isComic ? comic : original;
}
const comicOn = () => read("comic", read("theme", 0) === 5);
function colors(c) {
  let i = read("theme", 0);
  return read(
    "custom" + c,
    palette(c)[c ? 0 : i === 6 ? 5 : i] || palette(c)[0],
  ).slice(1);
}
function dark(hex) {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)
    .map((x) => parseInt(x, 16));
  return r * 0.299 + g * 0.587 + b * 0.114 < 151;
}
export function apply() {
  const c = comicOn(),
    [bg, blue, third, ink] = colors(c);
  const body = document.body,
    s = body.style;
  body.classList.toggle("comic", c);
  body.classList.toggle("amoled", bg === "#000000" && !c);
  body.classList.toggle("still", reduced());
  body.classList.toggle("static", !read("anim", true) || bg === "#000000");
  body.classList.toggle("noDust", !read("particles", true) || bg === "#000000");
  body.classList.toggle("hideCrew", !read("crew", true));
  const nav = c ? blue : "color-mix(in srgb," + blue + " 63%,#102a45)";
  for (let [key, val] of Object.entries({
    base: bg,
    blue,
    ink,
    nav,
    card: c ? "color-mix(in srgb," + bg + " 39%,white)" : third,
    secondary: c ? third : "#ffda47",
    action: c
      ? blue
      : dark(third)
        ? "#99e1ff"
        : "color-mix(in srgb," + blue + " 79%,black)",
    cta: c
      ? dark(blue)
        ? "white"
        : "#12151a"
      : dark(third)
        ? "#06111e"
        : dark(blue)
          ? "#fff"
          : "#09131f",
    fg: dark(blue) ? "white" : "#091b30",
  }))
    s.setProperty("--" + key, val);
  document.querySelector('meta[name="theme-color"]').content = blue;
}
const prefs = {
  crew: "Karakter anime",
  anim: "Animasi latar",
  particles: "Partikel",
  reduce: "Kurangi gerakan",
  sound: "Suara tombol",
};
function controls() {
  return (
    '<div class="card"><h3>Preferensi</h3>' +
    Object.entries(prefs)
      .map(
        ([k, v]) =>
          `<label><input type="checkbox" data-pref="${k}" ${read(k, ["crew", "anim", "particles"].includes(k)) ? "checked" : ""}>${v}</label>`,
      )
      .join("") +
    "</div>"
  );
}
function bind(parent) {
  parent.querySelectorAll("[data-pref]").forEach(
    (el) =>
      (el.onchange = () => {
        save(el.dataset.pref, el.checked);
        apply();
      }),
  );
}
export function themes() {
  const el = $("theme"),
    c = comicOn(),
    values = colors(c),
    sets = palette(c);
  el.innerHTML = `<h1>PENGATURAN TEMA</h1>
 <div class="card"><h2>MODE TAMPILAN</h2><p>Pilih tampilan. Otomatis tersimpan di browser ini.</p>
 <div class="twins">${["XEN Original", "XEN 3D Comic"].map((name, i) => `<button class="colorMode" aria-pressed="${i === +c}" data-mode="${i}"><span>${icon(i ? "Sparkles" : "Image")} ${i === +c ? "<b>AKTIF</b>" : ""}</span><strong>${name}</strong><small>${i ? "Kertas & tinta 3D" : "Palet warna bebas"}</small></button>`).join("")}</div></div>
 <div class="card"><h2>${icon("Palette")} KUSTOMISASI WARNA</h2><p>Ketuk warna untuk melihat hasilnya langsung.</p>
 ${["Latar layar", "Aksen utama", c ? "Aksen kedua" : "Kartu dan panel", "Tinta dan teks"].map((label, i) => `<label class="swatch"><input type="color" value="${values[i]}" aria-label="${label}" data-tone="${i}"><span>${label}<small>${["Latar halaman", "Tombol dan navigasi", c ? "Badge dan sorotan" : "Permukaan kartu", "Judul dan isi"][i]}</small></span><code>${values[i]}</code>${icon("Palette")}</label>`).join("")}
 <h3>Preset cepat</h3><div class="row">${sets
   .map(
     ([title, ...set], i) =>
       `<button data-set="${i}">${set
         .slice(1)
         .map((color) => `<i style="background:${color}"></i>`)
         .join("")}${title}</button>`,
   )
   .join("")}</div>
 <button class="wide" id="resetColors">${icon("RefreshCw")} Reset warna asli</button></div>
 <div class="card example"><h3>Contoh tampilan langsung</h3><div><b>XEN ${c ? "3D COMIC" : "ORIGINAL"}</b><p>Langit luas, lautan bebas.</p><button data-go="menu" class="primary">${icon("Compass")} Lihat Menu</button></div></div>${controls()}`;
  function setColors(arr) {
    save("custom" + c, arr);
    apply();
    themes();
  }
  el.querySelectorAll("[data-mode]").forEach(
    (b) =>
      (b.onclick = () => {
        save("comic", !!+b.dataset.mode);
        apply();
        themes();
      }),
  );
  el.querySelectorAll("[data-set]").forEach(
    (b) => (b.onclick = () => setColors(sets[b.dataset.set])),
  );
  el.querySelectorAll("[data-tone]").forEach(
    (input) =>
      (input.oninput = () => {
        values[input.dataset.tone] = input.value;
        input.parentElement.querySelector("code").textContent = input.value;
        save("custom" + c, ["Custom", ...values]);
        apply();
      }),
  );
  $("resetColors").onclick = () => setColors(sets[0]);
  bind(el);
}
export function settings(refresh) {
  const el = $("settings");
  el.innerHTML = `<h1>Profil & pengaturan</h1><div class="card"><div class="avatar">${avatar()}</div>
 <form id="prefs"><label>Nama tampilan<input required id="username" maxlength="24" value="${esc(read("name", "Tamu"))}"></label>
 <label>Avatar<select id="avatar">${["⚓", "🧭", "🏴‍☠️", "🐳", "🌊", "🌴"].map((x) => `<option value="${x}">${x === "⚓" ? "Logo XEN" : x}</option>`).join("")}</select></label>
 <label>Bahasa navigasi dan tanggal<select id="lang"><option value="id">Indonesia</option><option value="en">English</option></select></label>
 <button class="primary">Simpan profil</button></form></div>
 <div class="card" id="account"></div><div class="card" id="cloud"></div>${controls()}<div class="card"><h3>Data aplikasi</h3><div class="row"><button data-go="notes">Catatan</button><button id="export">Ekspor TXT</button></div>
 <label>Impor catatan TXT<input type="file" id="import" accept=".txt"></label>
 <div class="row"><button id="clear">Bersihkan cache</button><button id="resetPrefs">Reset preferensi</button><button data-act="logout">${icon("LogOut")} Keluar</button></div></div><p>XEN APK Ultimate 10.0 · PWA lokal</p>`;
  account();
  cloud();
  $("avatar").value = read("avatar", "⚓");
  $("lang").value = read("lang", "id");
  $("prefs").onsubmit = (e) => {
    e.preventDefault();
    for (const k of ["avatar", "lang", "username"])
      save(k === "username" ? "name" : k, $(k).value.trim() || "Tamu");
    refresh();
    settings(refresh);
    toast("Profil diperbarui");
  };
  $("export").onclick = () =>
    download(
      new Blob([read("notes", "")], { type: "text/plain" }),
      "xen-notes.txt",
    );
  $("import").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f || f.size > 200000 || !f.name.toLowerCase().endsWith(".txt"))
      return toast("Pilih TXT hingga 200 KB");
    if (
      save(
        "notes",
        [read("notes", ""), await f.text()].filter(Boolean).join("\n"),
      )
    )
      toast("Catatan ditambahkan");
  };
  $("clear").onclick = async () => {
    try {
      if (!navigator.onLine) throw Error();
      for (const k of await caches.keys())
        if (k.startsWith("xen10-")) await caches.delete(k);
      navigator.serviceWorker?.controller?.postMessage("recache");
      toast("Cache dibersihkan dan dimuat ulang");
    } catch {
      toast("Periksa jaringan dan dukungan cache");
    }
  };
  $("resetPrefs").onclick = () => {
    for (const k of [
      "comic",
      "customfalse",
      "customtrue",
      "theme",
      "lang",
      ...Object.keys(prefs),
    ])
      save(k, null);
    apply();
    refresh();
    settings(refresh);
    toast("Preferensi direset");
  };
  bind(el);
}
