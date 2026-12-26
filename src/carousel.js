import { $, read, icon, esc, online } from "./ui";
export const modules = [
  [
    "pair",
    "MessageCircle",
    "Chat & Pairing",
    "Buka WhatsApp Web resmi",
    "WA",
    "#1bd078",
  ],
  [
    "reaction",
    "SmartphoneNfc",
    "Reaksi Channel WA",
    "Siapkan reaksi untuk dibagikan",
    "RCH",
    "#ffdb3e",
  ],
  [
    "bot",
    "Bot",
    "Add Userbot",
    "Verifikasi bot Telegram milikmu",
    "UBOT",
    "#3375fc",
  ],
  [
    "web",
    "FlaskConical",
    "Web Studio",
    "Editor HTML dan CSS lokal",
    "CODE",
    "#ff5740",
  ],
  [
    "hosting",
    "Server",
    "Panel Hosting",
    "Proyek dan deployment web",
    "PANEL",
    "#31bb85",
  ],
  ["ai", "Sparkles", "AI Tools", "Asisten dan riwayat lokal", "AI", "#3375fc"],
  [
    "chat",
    "MessagesSquare",
    "XEN AI",
    "Buka XEN AI di browser",
    "CHAT",
    "#bc82ff",
  ],
];
export const devices = [
  [
    "phone",
    "Smartphone",
    "XEN RAT",
    "Informasi perangkat dan pendaftaran lokal",
    "DEVICE",
    "#e9392c",
  ],
  [
    "display",
    "Monitor",
    "Layar & Browser",
    "Resolusi, piksel dan dukungan sentuh",
    "INFO",
    "#3375fc",
  ],
  [
    "power",
    "BatteryCharging",
    "Daya & Performa",
    "Baterai dan waktu muat aplikasi",
    "POWER",
    "#289d45",
  ],
  [
    "access",
    "ShieldCheck",
    "Izin Browser",
    "Status izin untuk situs ini",
    "IZIN",
    "#8528b0",
  ],
  [
    "disk",
    "HardDrive",
    "Penyimpanan",
    "Kapasitas dan penggunaan situs",
    "DATA",
    "#008793",
  ],
  [
    "session",
    "Clock",
    "Sesi Lokal",
    "Riwayat akses dan jaringan browser",
    "LOG",
    "#b05322",
  ],
];
const positions = { menu: 0, device: 0 };
export function clock() {
  const now = new Date(),
    h = now.getHours(),
    lang = read("lang", "id");
  const date = (opts) => now.toLocaleDateString(lang, opts);
  const zone =
    new Intl.DateTimeFormat(lang, { timeZoneName: "short" })
      .formatToParts(now)
      .find((x) => x.type === "timeZoneName")?.value || "";
  const time = (
    lang === "id"
      ? ["Malam", "Pagi", "Siang", "Sore", "Malam"]
      : ["Night", "Morning", "Afternoon", "Evening", "Night"]
  )[h < 5 ? 0 : h < 11 ? 1 : h < 15 ? 2 : h < 19 ? 3 : 4];
  $("clock").innerHTML =
    `<div class="clockface"><div class="bar"><span>${icon("Clock")}</span><div><b>${now.toTimeString().slice(0, 5)}</b><small>${esc(zone)} · ${time}</small></div></div><div class="bar"><span class="date"><i>${date({ weekday: "short" })}</i>${now.getDate()}</span><div><b>${date({ weekday: "long" })}</b><small>${date({ month: "short", year: "numeric" })}</small></div></div></div><footer>${icon("Network")} ${online()} ${icon("ShieldCheck")} XEN ${icon("Zap")} 18 Tools</footer>`;
}
export function carousel(id) {
  const root = $(id),
    menu = id === "menu",
    items = menu ? modules : devices,
    n = items.length;
  root.innerHTML =
    (menu
      ? `<div class="dust"></div><div class="split"><small class="tag"><i></i>XEN SYSTEM HUB</small><small class="tag">${n} MODUL</small></div>
 <div class="heading"><h1>MENU UTAMA</h1> <small>· XEN Tools & System Center</small></div><div class="card" id="clock"></div>`
      : `<div class="split"><small class="tag"><i></i>XEN RAT</small><button data-act="ratGuide">${icon("BookOpen")}Tutorial</button></div><h1>Pilih RAT</h1><p>6 menu</p>`) +
    `<div class="deck" role="region" tabindex="0" aria-label="Geser pilihan"><div class="track"></div></div>
 <div class="dots">${items.map((item, i) => `<button data-index="${i}" aria-label="${item[2]}"></button>`).join("")}</div>
 <div class="pager"><button aria-label="Sebelumnya">${icon("ChevronLeft")}</button><span aria-live="polite"></span><button aria-label="Berikutnya">${icon("ChevronRight")}</button></div>
 <div class="choice"></div>`;
  if (menu) clock();
  const deck = root.querySelector(".deck"),
    track = deck.firstChild,
    pager = root.querySelector(".pager"),
    dots = root.querySelector(".dots");
  function draw(delta = 0) {
    positions[id] = (positions[id] + delta + n) % n;
    const at = positions[id];
    const [route, k, title, caption, code, color] = items[at];
    root.style.setProperty("--accent", color);
    track.innerHTML = [-1, 0, 1]
      .map((offset) => {
        const [target, ic, t, desc, tag, c] = items[(at + offset + n) % n];
        const args = offset
          ? `data-move="${offset}" aria-hidden="true" tabindex="-1"`
          : `data-go="${target}"`;
        return menu
          ? `<button class="slide" style="--accent:${c}" ${args}><span class="orb">${icon(ic)}</span><span class="slab"><b>${t}</b><small>${desc}</small><strong>${tag}</strong></span></button>`
          : `<button class="rat" style="--accent:${c}" ${args}><span class="split"><i class="square">${icon(ic)}</i><strong>${tag}</strong></span><span class="ratTitle">${t}</span><small>${desc}</small><span class="enter">Buka menu ${icon("ArrowRight")}</span></button>`;
      })
      .join("");
    if (
      delta &&
      !document.body.classList.contains("still") &&
      !matchMedia("(prefers-reduced-motion:reduce)").matches
    ) {
      track.getAnimations().forEach((a) => a.cancel());
      track.animate(
        [
          {
            transform:
              "translateX(" +
              Math.sign(delta) * Math.min(130, deck.clientWidth * 0.37) +
              "px)",
            opacity: 0.55,
          },
          { transform: "none", opacity: 1 },
        ],
        { duration: 280, easing: "ease-out" },
      );
    }
    pager.querySelector("span").textContent =
      "GESER MENU (" + (at + 1) + "/" + n + ")";
    Array.from(dots.children).forEach((b, i) =>
      b.setAttribute("aria-current", at === i ? "true" : "false"),
    );
    root.querySelector(".choice").innerHTML =
      `<button class="card bar" data-go="${route}"><i class="square">${icon(k)}</i><span><b>${title}</b><small>${caption}</small></span></button><button class="primary" data-go="${route}">${icon(menu ? "Zap" : "ArrowRight")} Buka ${title}</button>`;
  }
  draw();
  pager.firstChild.onclick = () => draw(-1);
  pager.lastChild.onclick = () => draw(1);
  dots.onclick = (e) => {
    const j = e.target.closest("button")?.dataset.index;
    if (j !== undefined) draw(+j - positions[id]);
  };
  root.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      draw(e.key === "ArrowRight" ? 1 : -1);
      deck.focus({ preventScroll: true });
    }
  };
  let start,
    drag = false;
  deck.onpointerdown = (e) => {
    if (e.isPrimary) {
      start = [e.clientX, e.clientY];
      drag = false;
    }
  };
  deck.onpointercancel = () => {
    start = null;
  };
  deck.onpointerup = (e) => {
    if (!start) return;
    const dx = e.clientX - start[0],
      dy = e.clientY - start[1];
    start = null;
    if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy)) {
      drag = true;
      draw(-Math.sign(dx));
    }
  };
  deck.onclick = (e) => {
    const offset = e.target.closest("[data-move]")?.dataset.move;
    if (drag && e.detail) {
      e.stopPropagation();
      drag = false;
      return;
    }
    if (offset) draw(+offset);
  };
}
