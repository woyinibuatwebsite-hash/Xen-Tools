import { topics } from "./help";
import {
  $,
  icon,
  esc,
  read,
  save,
  toast,
  copy,
  link,
  download,
  online,
} from "./ui";
import { profile } from "./profiles";
import { rupiah, balance } from "./home";
import { devices } from "./carousel";
export const categories = [
  [
    "social",
    "TrendingUp",
    "Panel Follower",
    "Followers · Views · Subscribers",
    "SMM",
    "#cf2875",
  ],
  ["unique", "Zap", "Tools Unik", "Pilih nama acak", "Fast", "#3679ae"],
  [
    "islam",
    "Landmark",
    "Tools Islami",
    "Tasbih · Al-Qur’an",
    "Ibadah",
    "#059962",
  ],
  [
    "wallet",
    "Wallet",
    "TabunganKu",
    "Catatan pemasukan dan pengeluaran",
    "Income",
    "#1767a0",
  ],
  ["gram", "Camera", "XENGRAM", "Feed · Stories · Status", "Social", "#287bc1"],
  [
    "hosting",
    "Cloud",
    "Hosting Tools",
    "Kelola proyek web",
    "Deploy",
    "#28649d",
  ],
  ["latency", "Gauge", "Uji Koneksi", "Waktu respons XEN", "Test", "#e33435"],
  ["web", "Globe", "Web Tools", "Studio HTML dan CSS", "Web", "#00a3d5"],
  ["ai", "BrainCircuit", "AI Tools", "Prompt · Chat", "Brain", "#326696"],
  ["game", "Gamepad2", "Games", "Ocean Memory · Offline", "Play", "#774bee"],
  [
    "network",
    "Wifi",
    "Network",
    "Koneksi · Jenis jaringan",
    "Signal",
    "#3274af",
  ],
  [
    "file",
    "FileSearch",
    "Info File",
    "Cek metadata file lokal",
    "Scan",
    "#2971a9",
  ],
  [
    "contact",
    "Contact",
    "Kartu Kontak",
    "Buat kontak vCard",
    "Kontak",
    "#13ad61",
  ],
  [
    "download",
    "Download",
    "Downloader",
    "Wallpaper · Logo XEN",
    "Fetch",
    "#235d92",
  ],
  ["quote", "Rocket", "Generator", "Quote · Kartu cerita", "Create", "#346893"],
  ["stream", "Tv", "Stream", "Tur Xen-Apk dan video lokal", "Watch", "#1466a0"],
  [
    "anime",
    "BookMarked",
    "Anime List",
    "Koleksi dan progres anime",
    "List",
    "#cc3d5b",
  ],
  [
    "drama",
    "Clapperboard",
    "Drama Stream",
    "Daftar drama · Episode",
    "Watch",
    "#20577e",
  ],
];
export function tools() {
  $("tools").innerHTML =
    `<div class="toolbanner"><h1>TOOLS GATEWAY</h1><small>Tools Unik · Hosting · AI · Games & lainnya</small></div>
 <div class="divider">${icon("Compass")} TOOLS GATEWAY ${icon("Compass")}</div>
 <div class="card metrics"><span>ROLE<b>${profile() ? "LOKAL" : "TAMU"}</b></span><span>JUMLAH MENU<b>${categories.length} TOOLS</b></span><span>SESI<b>${online()}</b></span></div>
 <button class="stripe" data-go="wallet">${icon("Wallet")}<span>DOMPET XEN<small>Tabungan · ${rupiah(balance())}</small></span><strong>Buka →</strong></button>
 <div class="gateway"><div class="split"><div><h2>KATEGORI MENU</h2><p>Pilih kategori yang Anda butuhkan.</p></div><b>18 Modules</b></div>
 <label class="finder">${icon("FileSearch")}<input type="search" id="findTool" aria-label="Cari alat" placeholder="Cari kategori…"></label>
 <div class="grid">${categories.map(([id, k, title, desc, badge, c], i) => `<button class="tool" style="--tint:${c};--idx:${i % 4}" data-go="${id}"><span class="square">${icon(k)}</span><em>${badge}</em><b>${title}</b><small>${desc}</small>${icon(k)}</button>`).join("")}</div><p id="noTools" hidden>Kategori belum ditemukan. Coba kata lain.</p></div>`;
  const tiles = [...$("tools").querySelectorAll(".tool")];
  $("findTool").oninput = () => {
    const q = $("findTool").value.trim().toLowerCase();
    tiles.forEach(
      (b, i) =>
        (b.hidden = !categories[i]
          .slice(0, 5)
          .join(" ")
          .toLowerCase()
          .includes(q)),
    );
    $("noTools").hidden = tiles.some((b) => !b.hidden);
  };
}
let release = () => {};
export function leave() {
  release();
  release = () => {};
}
const field = (label, id, type = "text", extra = "") =>
  `<label>${label}<input id="${id}" type="${type}" required maxlength="100" ${extra}></label>`;
const area = (label, id, limit = 1000) =>
  `<label>${label}<textarea id="${id}" maxlength="${limit}" required></textarea></label>`;
function task(markup) {
  $("work").innerHTML = markup;
}
function form(html, action, fn, extra = "") {
  task(
    `<form id="run">${html}<button class="primary wide">${action} ${icon("ArrowRight")}</button></form><p id="err" role="alert"></p><div id="output"></div>${extra}`,
  );
  const f = $("run");
  f.onsubmit = async (e) => {
    e.preventDefault();
    const err = $("err"),
      button = f.querySelector("button");
    button.disabled = true;
    err.textContent = "";
    try {
      await fn($("output"));
    } catch (ex) {
      err.textContent = ex.message;
    } finally {
      button.disabled = false;
    }
  };
}
const val = (id) => $(id).value.trim();
const hints = {
  social:
    "Catat jumlah hari ini. Setelah dua catatan, selisih pengikut akan terlihat di sini.",
  ledger:
    "Pilih Masuk untuk menambah tabungan atau Keluar untuk mencatat pengeluaran.",
  hosting: "Proyek yang kamu simpan bisa dibuka dari sini.",
  gram: "Pilih Feed untuk menyimpan tulisan atau Story untuk menayangkannya selama 24 jam di browser ini.",
  anime: "Pilih dari koleksi di atas atau masukkan judul sendiri.",
  drama: "Simpan judul untuk menandai episode yang terakhir kamu tonton.",
};
function log(key, row, empty = hints[key]) {
  const box = document.createElement("div");
  $("work").append(box);
  function render() {
    const items = read(key, []);
    box.innerHTML = items.length
      ? items
          .map(
            (x, i) =>
              `<div class="listrow"><div>${row(x, i)}</div><button data-delete="${i}" aria-label="Hapus entri ${i + 1}">${icon("Trash2")}</button></div>`,
          )
          .join("")
      : "<p>" + empty + "</p>";
    box.querySelectorAll("[data-delete]").forEach(
      (b) =>
        (b.onclick = () => {
          const a = items.slice();
          a.splice(+b.dataset.delete, 1);
          if (save(key, a)) detail(key === "ledger" ? "wallet" : key, goTo);
        }),
    );
  }
  render();
}
let goTo;
function add(id, key, item) {
  const old = read(key, []);
  if (old.length >= 300)
    return toast(
      "Daftar penuh. Hapus entri yang tidak diperlukan sebelum menambah lagi.",
    );
  const items = [item, ...old];
  if (save(key, items)) detail(id, goTo);
}
function library(id) {
  const isDrama = id === "drama";
  const picks = isDrama
    ? [
        ["Racket Boys", "81443941", "Bulu tangkis"],
        ["Navillera", "81403966", "Balet"],
      ]
    : [
        ["Haikyu!!", "80090673", "Voli"],
        ["Pokémon Concierge", "81186864", "Petualangan"],
      ];
  const existing = read(id, []);

  form(
    field("Judul " + (isDrama ? "drama" : "anime"), "title") +
      field(
        "Episode terakhir",
        "ep",
        "number",
        'min="0" max="100000" value="0"',
      ) +
      field(
        "Tautan tontonan resmi (opsional)",
        "url",
        "url",
        'placeholder="https://"',
      ).replace("required", ""),
    "Simpan tontonan",
    () => {
      if (!val("title")) throw Error("Isi judul.");
      if (val("url")) {
        const u = new URL(val("url"));
        if (u.protocol !== "https:" || u.username || u.password)
          throw Error("Gunakan tautan HTTPS publik.");
      }
      add(id, id, { name: val("title"), ep: +val("ep"), url: val("url") });
    },
  );
  $("work").insertAdjacentHTML(
    "afterbegin",
    `<h2>Pilihan ${isDrama ? "drama" : "anime"}</h2><div class="picks">${picks.map(([label, path, genre], i) => `<article><div><small>${genre}</small><b>${label}</b></div><div class="row">${link("https://www.netflix.com/id/title/" + path, "Netflix")}<button data-add-title="${i}">${existing.some((x) => x.name === label) ? "Lihat" : "Simpan"}</button></div></article>`).join("")}</div><p class="fine">Tontonan dibuka di Netflix sesuai wilayah dan langganan. Progres episode disimpan manual di sini.</p><h3>Koleksi pribadi</h3>`,
  );
  log(
    id,
    (x, i) =>
      `<b>${esc(x.name)}</b><p>Episode ${x.ep}</p><div class="row"><button data-minus="${i}" aria-label="Kurangi episode ${esc(x.name)}" ${!x.ep ? "disabled" : ""}>−</button><button data-plus="${i}">+ Episode</button> ${x.url ? link(x.url, "Tonton") : ""}</div>`,
  );
  $("work")
    .querySelectorAll("[data-add-title]")
    .forEach(
      (b) =>
        (b.onclick = () => {
          const [name, path] = picks[b.dataset.addTitle];
          const i = existing.findIndex((it) => it.name === name);
          if (i >= 0)
            return $("work")
              .querySelector('[data-plus="' + i + '"]')
              .scrollIntoView({ block: "center" });
          add(id, id, {
            name,
            ep: 0,
            url: "https://www.netflix.com/id/title/" + path,
          });
          toast(name + " tersimpan");
        }),
    );
  $("work")
    .querySelectorAll("[data-minus]")
    .forEach(
      (b) =>
        (b.onclick = () => {
          const list = read(id, []);
          list[b.dataset.minus].ep = Math.max(0, list[b.dataset.minus].ep - 1);
          if (save(id, list)) library(id);
        }),
    );
  $("work")
    .querySelectorAll("[data-plus]")
    .forEach(
      (b) =>
        (b.onclick = () => {
          const a = read(id, []);
          a[b.dataset.plus].ep = Math.min(100000, a[b.dataset.plus].ep + 1);
          save(id, a);
          library(id);
        }),
    );
}
function game() {
  const faces = ["Ship", "Anchor", "Compass", "Star", "Cloud", "Zap"];
  const shuffled = [...faces, ...faces];
  for (let i = 11; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  task(
    `<div class="gameintro"><b>Ocean Memory</b><p>Temukan enam pasang simbol laut.</p></div><div class="grid board">${shuffled.map((_, i) => `<button aria-label="Kartu ${i + 1}">${icon("Shield")}</button>`).join("")}</div><p role="status" id="moves">0 langkah · Rekor ${read("best", "—")}</p><button id="restart">Acak ulang</button>`,
  );
  const buttons = [...document.querySelectorAll(".board button")];
  let first = null,
    moves = 0,
    won = 0,
    timer,
    busy = false;
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        if (busy || i === first || b.disabled) return;
        b.innerHTML = icon(shuffled[i]);
        b.classList.add("flipped");
        if (first === null) {
          first = i;
          return;
        }
        moves++;
        if (shuffled[i] === shuffled[first]) {
          b.disabled = buttons[first].disabled = true;
          won++;
          first = null;
        } else {
          busy = true;
          timer = setTimeout(() => {
            for (const k of [first, i]) {
              buttons[k].innerHTML = icon("Shield");
              buttons[k].classList.remove("flipped");
            }
            first = null;
            busy = false;
          }, 720);
        }
        if (won === 6) save("best", Math.min(moves, read("best", Infinity)));
        $("moves").textContent =
          (won === 6 ? "Selesai! " : "") +
          moves +
          " langkah · Rekor " +
          read("best", "—");
      }),
  );
  release = () => clearTimeout(timer);
  $("restart").onclick = () => {
    leave();
    game();
  };
}
function cards() {
  form(
    area("Tulis kutipan", "quote", 125) +
      field("Nama penulis", "author").replace("100", "28") +
      '<label>Latar<select id="wall"><option value="ocean">Laut</option><option value="sky">Petualang</option><option value="manga">Manga</option><option value="voyage">Laut malam</option></select></label>',
    "Buat kartu",
    async (out) => {
      const q = val("quote"),
        author = val("author");
      if (!q || !author) throw Error("Tulis kutipan dan nama.");
      const image = new Image();
      image.src = "/" + val("wall") + ".webp";
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = 900;
      canvas.height = 1200;
      const ctx = canvas.getContext("2d"),
        scale = Math.max(900 / image.width, 1200 / image.height);
      ctx.drawImage(
        image,
        (900 - image.width * scale) / 2,
        (1200 - image.height * scale) / 2,
        image.width * scale,
        image.height * scale,
      );
      ctx.fillStyle = "#04101d99";
      ctx.fillRect(0, 0, 900, 1200);
      ctx.fillStyle = "white";
      ctx.textAlign = "center";
      ctx.font = '900 47px "Nunito Sans"';
      let line = "",
        lines = [];
      for (const c of "“" + q + "”") {
        if (c === "\n" || ctx.measureText(line + c).width > 770) {
          if (line) lines.push(line);
          line = "";
        }
        if (c !== "\n") line += c;
      }
      if (line) lines.push(line);
      if (lines.length > 13) throw Error("Maksimal 13 baris.");
      lines.forEach((s, i) =>
        ctx.fillText(s, 450, 540 + (i - lines.length / 2) * 63, 795),
      );
      ctx.fillStyle = "#ffdc84";
      ctx.font = '700 32px "Nunito Sans"';
      ctx.fillText("— " + author, 450, 600 + lines.length * 31.5, 775);
      out.replaceChildren(canvas);
      const a = document.createElement("a");
      a.className = "action";
      a.download = "xen-quote.jpg";
      a.href = canvas.toDataURL("image/jpeg", 0.9);
      a.textContent = "Simpan JPG";
      out.append(a);
    },
  );
}
function run(id) {
  switch (id) {
    case "social": {
      const list = read(id, []),
        change = list.length > 1 ? list[0].followers - list[1].followers : null;
      form(
        "<p>Catat statistik akunmu secara manual.</p>" +
          ["Followers", "Views", "Subscribers"]
            .map((n) => field(n, n, "number", 'min="0" max="99999999999"'))
            .join(""),
        "Catat statistik",
        () =>
          add(id, id, {
            followers: +val("Followers"),
            views: +val("Views"),
            subs: +val("Subscribers"),
            date: new Date().toLocaleString("id-ID"),
          }),
        change !== null
          ? "<b>Perubahan pengikut " + (change > 0 ? "+" : "") + change + "</b>"
          : "",
      );
      log(
        id,
        (x) =>
          `<small>${esc(x.date)}</small>${x.followers} followers · ${x.views} views · ${x.subs} subs`,
      );
      break;
    }
    case "unique":
      form(
        area("Nama peserta, satu per baris", "names"),
        "Pilih nama",
        (out) => {
          const names = val("names")
            .split("\n")
            .filter((s) => s.trim());
          if (names.length < 2) throw Error("Masukkan setidaknya dua nama.");
          out.textContent = names[Math.floor(Math.random() * names.length)];
        },
      );
      break;
    case "islam": {
      task(
        '<h3>Tasbih digital</h3><button class="tasbih" id="count"></button><div class="row"><button id="minus">− 1</button><button id="reset">Reset</button>' +
          link("https://quran.kemenag.go.id/", "Al-Qur’an") +
          "</div>",
      );
      const tick = (n) => {
        save("tasbih", n);
        $("count").textContent = n;
      };
      $("count").textContent = read("tasbih", 0);
      $("count").onclick = () => tick(+read("tasbih", 0) + 1);
      $("minus").onclick = () => tick(Math.max(0, read("tasbih", 0) - 1));
      $("reset").onclick = () => tick(0);
      break;
    }
    case "wallet": {
      const rows = read("ledger", []);
      const sum = (sign) =>
        rupiah(rows.reduce((n, x) => n + Math.max(0, x.amount * sign), 0));
      form(
        "<p>Saldo catatan lokal</p><h2>" +
          rupiah(balance()) +
          `</h2><div class="twins totals"><div>Masuk<b>${sum(1)}</b></div><div>Keluar<b>${sum(-1)}</b></div></div>` +
          '<label>Jenis<select id="sign"><option value="1">Masuk</option><option value="-1">Keluar</option></select></label>' +
          field(
            "Nominal rupiah",
            "amount",
            "number",
            'min="1" max="999999999999"',
          ) +
          field("Keterangan", "note"),
        "Catat",
        () =>
          add(id, "ledger", {
            amount: +val("amount") * +val("sign"),
            note: val("note"),
            date: new Date().toLocaleDateString("id-ID"),
          }),
      );
      log(
        "ledger",
        (x) =>
          `<b>${rupiah(x.amount)}</b> · ${esc(x.note)}<small>${esc(x.date)}</small>`,
      );
      break;
    }
    case "gram": {
      const saved = read("gram", []),
        live = saved.filter((x) => !x.expire || x.expire > Date.now());
      if (live.length !== saved.length) save("gram", live);
      form(
        '<label>Publikasi lokal<select id="kind"><option value="post">Feed</option><option value="story">Story · 24 jam</option></select></label>' +
          area("Feed pribadi di browser ini", "post", 500),
        "Terbitkan lokal",
        () => {
          if (!val("post")) throw Error("Status kosong.");
          add(id, id, {
            text: val("post"),
            expire: val("kind") === "story" ? Date.now() + 86400000 : 0,
            date: new Date().toLocaleString("id-ID"),
          });
        },
        '<button data-go="quote">Buat gambar story</button>',
      );
      log(
        id,
        (x) =>
          `<div class="${x.expire ? "story" : "post"}"><small>${x.expire ? "Story · 24 jam" : "Feed"} · ${esc(x.date)}</small><p>${esc(x.text)}</p></div>`,
      );
      break;
    }
    case "hosting":
      form(
        field("Nama proyek", "project") +
          field(
            "URL deployment",
            "url",
            "url",
            'placeholder="https://123.vercel.app"',
          ),
        "Simpan proyek",
        () => {
          const url = new URL(val("url"));
          if (url.protocol !== "https:" || url.username || url.password)
            throw Error("Gunakan URL HTTPS publik.");
          add(id, id, { url: url.href, name: val("project") });
        },
        '<h3>Akses cepat</h3><div class="row">' +
          link("https://vercel.com/dashboard", "Vercel") +
          link(
            "https://github.com/woyinibuatwebsite-hash/Xen-Tools",
            "Repo XEN",
          ) +
          link("https://xen-apk-ultimate.vercel.app/", "Xen-Apk") +
          "</div>",
      );
      log(id, (x) => link(x.url, esc(x.name)));
      break;
    case "latency":
      form(
        "<p>Ukur waktu satu permintaan ke server XEN dari perangkat ini.</p>",
        "Uji koneksi",
        async (out) => {
          out.textContent = "Memeriksa…";
          try {
            const start = performance.now(),
              r = await fetch("/api/service", {
                cache: "no-store",
                signal: AbortSignal.timeout(8000),
              });
            if (!r.ok || typeof (await r.json()).ai !== "boolean")
              throw Error();
            out.textContent =
              Math.round(performance.now() - start) + " ms • Respons XEN";
          } catch {
            out.textContent = "Server XEN tidak terjangkau.";
          }
        },
      );
      break;
    case "web":
      form(
        area("HTML", "html", 30000) +
          area("CSS", "css", 15000).replace("required", ""),
        "Pratinjau",
        (out) => {
          const page =
            "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; img-src data:\"><style>" +
            val("css") +
            "</style>" +
            val("html");
          out.innerHTML = '<iframe title="Pratinjau" sandbox=""></iframe>';
          out.firstChild.srcdoc = page;
        },
      );
      $("html").value = "<h1>XEN</h1>";
      $("css").value =
        "body { background: #102a45; color: white; font-family: sans-serif; }";
      break;
    case "game":
      game();
      break;
    case "file":
    case "stream": {
      task(
        field(
          id === "stream" ? "Pilih video lokal" : "Pilih file lokal",
          "fileInput",
          "file",
          id === "stream" ? 'accept="video/*" multiple' : "multiple",
        ) + '<div id="media"></div>',
      );
      let url;
      if (id === "stream") {
        $("media").innerHTML =
          '<video id="tour" playsinline controls preload="none" poster="/voyage.webp" src="/tur-xen.mp4"></video><h3>Tur Xen-Apk</h3><p>Putar panduan singkat atau pilih video dari perangkatmu.</p>';
        $("tour").onerror = () => {
          if ($("tour"))
            $("tour").parentElement.querySelector("p").textContent =
              "Tur tidak dapat diputar di browser ini. Buka Pusat Guide untuk petunjuk tertulis.";
        };
        $("tour").onplay = () => $("audio").pause();
      } else {
        $("media").innerHTML =
          '<h3>Contoh file dari aplikasi</h3><button id="fileExample">' +
          icon("FileSearch") +
          " Periksa poster kapal</button>";
        $("fileExample").onclick = async (e) => {
          const parent = e.currentTarget.parentElement;
          try {
            const r = await fetch("/voyage.webp");
            if (!r.ok) throw Error();
            const blob = await r.blob();
            parent.innerHTML =
              '<img class="filepreview" src="/voyage.webp" alt="Kapal saat malam"><b>voyage.webp</b><p>' +
              esc(blob.type) +
              " · " +
              blob.size.toLocaleString("id-ID") +
              " byte</p>";
          } catch {
            parent.textContent = "Tidak dapat membuka poster.";
          }
        };
      }
      release = () => {
        if (url) URL.revokeObjectURL(url);
      };
      $("fileInput").onchange = (e) => {
        release();
        const files = [...e.target.files];
        if (!files.length) return;
        if (id === "file") {
          $("media").innerHTML = files
            .map(
              (f) =>
                `<p><b>${esc(f.name)}</b><br>${esc(f.type || "Tanpa tipe")} · ${f.size.toLocaleString()} byte<br>${new Date(f.lastModified).toLocaleString()}</p>`,
            )
            .join("");
          return;
        }
        $("media").innerHTML =
          "<video controls playsinline></video>" +
          files
            .map((f, i) => `<button data-video="${i}">${esc(f.name)}</button>`)
            .join("");
        const video = $("media").firstChild;
        function play(i) {
          release();
          video.src = url = URL.createObjectURL(files[i]);
          video.onended = () => {
            if (files[i + 1]) play(i + 1);
          };
          video.play().catch(() => toast("Tekan putar atau pilih video lain"));
        }
        $("media")
          .querySelectorAll("button")
          .forEach((b, i) => (b.onclick = () => play(i)));
        $("audio").pause();
        play(0);
      };
      break;
    }
    case "contact":
      form(
        field("Nama kontak", "person") +
          field("Nomor telepon", "phone", "tel", 'placeholder="+62…"'),
        "Unduh vCard",
        () => {
          const phone = val("phone").replaceAll(" ", "");
          if (!/^\+?[0-9]{6,16}$/.test(phone)) throw Error("Periksa nomor.");
          const person = val("person").replace(/[;,\\]/g, " ");
          if (!person.trim()) throw Error("Masukkan nama.");
          download(
            new Blob(
              [
                "BEGIN:VCARD\r\nVERSION:3.0\r\nFN:" +
                  person +
                  "\r\nN:" +
                  person +
                  ";;;;\r\nTEL:" +
                  phone +
                  "\r\nEND:VCARD\r\n",
              ],
              { type: "text/vcard" },
            ),
            "xen.vcf",
          );
        },
      );
      break;
    case "download":
      task(
        '<div class="grid gallery">' +
          [
            ["ocean", "Samudra"],
            ["manga", "Manga"],
            ["sky", "Petualang"],
            ["mark", "Logo XEN"],
            ["voyage", "Layar Malam"],
            ["gate", "Pintu XEN"],
          ]
            .map(
              ([asset, n]) =>
                `<a download href="/${asset}.webp"><img loading="lazy" src="/${asset}.webp" alt="">${icon("Download")} ${n}</a>`,
            )
            .join("") +
          "</div>",
      );
      break;
    case "quote":
      cards();
      $("quote").value = "Laut yang tenang pun pernah melewati badai.";
      $("author").value = read("name", "XEN APK");
      $("wall").value = "voyage";
      $("quote").placeholder = "Ganti dengan kutipanmu";
      $("run").requestSubmit();
      break;
    case "anime":
    case "drama":
      library(id);
      break;
    case "notes":
      form(
        area("Catatan lokal", "note", 200000).replace("required", ""),
        "Simpan",
        () => {
          if (save("notes", $("note").value)) toast("Catatan tersimpan");
        },
      );
      $("note").value = read("notes", "");
      break;
    case "pair":
      task(
        "<h2>Tautkan perangkatmu</h2><ol><li>Buka WhatsApp Web di komputer milikmu.</li><li>Di HP, buka WhatsApp dan pilih Perangkat tertaut.</li><li>Pilih Tautkan perangkat dan pindai kode di layar komputer langsung dari WhatsApp.</li></ol><p>Kelola sesi dari menu Perangkat tertaut di HP.</p>" +
          link("https://web.whatsapp.com/", "Buka WhatsApp Web"),
      );
      break;
    case "reaction":
      form(
        '<label>Reaksi<select id="reaction"><option>🔥</option><option>👏</option><option>👍</option><option>🎉</option></select></label>' +
          field("Komentar", "comment"),
        "Salin reaksi",
        () => copy(val("reaction") + " " + val("comment")),
      );
      break;
    case "stats":
      task(
        `<div class="twins totals"><div>Sesi terbaru<b>${read("sessions", []).length}</b></div><div>Kategori dicoba<b>${new Set(read("activity", []).map((x) => x.id)).size} / 18</b></div></div><h3>Aktivitas terbaru</h3>` +
          (read("activity", [])
            .map(
              (x) =>
                `<p>${esc(categories.find((a) => a[0] === x.id)?.[2])} · ${esc(x.when)}</p>`,
            )
            .join("") ||
            "<p>Buka satu kategori untuk mulai mengisi riwayat.</p><button data-go=tools>Buka Tools</button>") +
          '<button data-go="session">Riwayat sesi</button>',
      );
      break;
    case "guide":
    case "tutorial":
      task(
        id === "guide"
          ? '<h2>Mulai dari sini</h2><p>Di Menu, geser kartu atau pilih titik untuk pindah modul. Tekan kartu untuk membuka. Tab RAT memeriksa perangkat ini. Tools punya 18 kategori. Tema mengubah seluruh tampilan.</p><button data-go="menu">Jelajahi Menu</button>'
          : '<h2>Putar musik sambil menjelajah</h2><p>1. Buka Musik dan pilih file audio di HP.</p><p>2. Pilih beberapa lagu sekaligus untuk membuat playlist.</p><p>3. Pindah ke tab lain. Gunakan pemutar kecil di atas navigasi untuk menjeda atau ganti lagu.</p><button data-go="music">Buka Musik</button>',
      );
      $("work").insertAdjacentHTML(
        "beforeend",
        '<button class="primary wide" data-go="stream">' +
          icon("Play") +
          " Tonton tur Xen-Apk</button><h3>Petunjuk fitur</h3>" +
          topics
            .filter((x) => x[0] !== "guide")
            .map(
              ([route, name, , text]) =>
                "<details><summary>" +
                esc(name) +
                "</summary><p>" +
                esc(text) +
                '</p><button data-go="' +
                route +
                '">Buka ' +
                esc(name) +
                "</button></details>",
            )
            .join(""),
      );
      break;
    default:
      diagnose(id);
  }
}
async function diagnose(id) {
  const target = $("work"),
    info = {};
  target.innerHTML = "<p>Memeriksa browser…</p>";
  async function readApi(label, fn) {
    try {
      info[label] = await fn();
    } catch {
      info[label] = "Tidak didukung";
    }
  }
  switch (id) {
    case "phone":
      Object.assign(info, {
        Browser: navigator.userAgent,
        Bahasa: navigator.language,
        "CPU logis": navigator.hardwareConcurrency,
        "Profil perangkat": read("register", false)
          ? "Terdaftar di XEN lokal"
          : "Belum terdaftar",
      });
      break;
    case "display":
      Object.assign(info, {
        Layar: screen.width + " × " + screen.height,
        Viewport: innerWidth + " × " + innerHeight,
        "Rasio piksel": devicePixelRatio,
        "Titik sentuh": navigator.maxTouchPoints,
      });
      break;
    case "power":
      await readApi("Baterai", async () => {
        const b = await navigator.getBattery();
        return (
          Math.round(b.level * 100) +
          "%" +
          (b.charging ? " · Mengisi daya" : "")
        );
      });
      info["DOM interaktif"] =
        Math.round(
          performance.getEntriesByType("navigation")[0]?.domInteractive || 0,
        ) + " ms";
      info["Durasi sesi"] = Math.floor(performance.now() / 1000) + " detik";
      break;
    case "access":
      await Promise.all(
        ["camera", "microphone", "geolocation", "notifications"].map((name) =>
          readApi(
            name,
            async () => (await navigator.permissions.query({ name })).state,
          ),
        ),
      );
      info.Pengaturan = "Ubah izin di menu pengaturan situs pada browser.";
      break;
    case "disk":
      await readApi("Estimasi penggunaan situs", async () => {
        const s = await navigator.storage.estimate();
        return (
          (s.usage / 1048576).toFixed(1) +
          " / " +
          Math.round(s.quota / 1048576) +
          " MB"
        );
      });
      await readApi("Cache XEN", async () => {
        const k = (await caches.keys()).find((k) => k.startsWith("xen10-"));
        return k
          ? (await (await caches.open(k)).keys()).length + " file"
          : "Belum ada cache";
      });
      break;
    case "session":
      read("sessions", []).forEach((s, i) => (info["Sesi " + (i + 1)] = s));
      info.Jaringan = online();
      break;
    case "network":
      Object.assign(info, {
        "Status browser": online(),
        "Tipe efektif": navigator.connection?.effectiveType,
        "Perkiraan RTT":
          navigator.connection?.rtt != null
            ? navigator.connection.rtt + " ms"
            : null,
        "Estimasi unduh":
          navigator.connection?.downlink != null
            ? navigator.connection.downlink + " Mbps"
            : null,
      });
      break;
  }
  if (!target.isConnected) return;
  target.innerHTML =
    Object.entries(info)
      .map(
        ([k, v]) => `<p>${esc(k)}<br><b>${esc(v ?? "Tidak didukung")}</b></p>`,
      )
      .join("") +
    '<div class="row"><button id="refresh">' +
    icon("RefreshCw") +
    " Refresh</button>" +
    (id === "phone"
      ? '<button id="register">' +
        (read("register", false)
          ? "Hapus pendaftaran"
          : "Daftarkan browser ini") +
        "</button>"
      : id === "network"
        ? '<button data-go="latency">Uji koneksi</button>'
        : "") +
    "</div>";
  $("refresh").onclick = () => diagnose(id);
  if (id === "phone")
    $("register").onclick = () => {
      save("register", !read("register", false));
      diagnose(id);
    };
}
export function detail(id, go) {
  goTo = go;
  const device = devices.find((x) => x[0] === id),
    category = categories.find((x) => x[0] === id);
  const title =
    (device || category)?.[2] ||
    {
      stats: "Statistik XEN",
      guide: "Pusat Guide",
      tutorial: "Tutorial",
      pair: "Chat & Pairing",
      reaction: "Reaksi Channel WA",
      chat: "XEN AI",
      notes: "Catatan",
    }[id];
  $("detail").innerHTML =
    `<div class="bar subhead"><button id="return" aria-label="Kembali">${icon("ArrowLeft")}</button><h1>${title}</h1></div><div class="card" id="work"></div>`;
  $("return").onclick = () =>
    go(
      device
        ? "device"
        : category
          ? "tools"
          : ["pair", "reaction", "chat"].includes(id)
            ? "menu"
            : "home",
    );
  run(id);
  extras(id);
}
function extras(id) {
  const box = $("work");
  if (id === "unique") {
    box.insertAdjacentHTML(
      "afterbegin",
      '<div class="row"><button id="crewNames">Contoh kru</button><button id="emptyNames">Kosongkan</button></div>',
    );
    $("crewNames").onclick = () => {
      $("names").value = ["Nara", "Awan", "Samudra", "Senja", "Langit"].join(
        "\n",
      );
    };
    $("emptyNames").onclick = () => {
      $("names").value = "";
      $("output").replaceChildren();
      $("names").focus();
    };
  }
  if (id === "gram") {
    box.insertAdjacentHTML(
      "afterbegin",
      '<div class="status-sample"><small>Pratinjau pribadi</small><b></b><p></p></div>',
    );
    box.querySelector(".status-sample b").textContent = read("name", "Tamu");
    const preview = () =>
      (box.querySelector(".status-sample p").textContent =
        $("post").value.trim() || "Tulis momenmu hari ini…");
    $("post").oninput = preview;
    preview();
  }
  if (id === "web") {
    $("run").insertAdjacentHTML(
      "beforebegin",
      '<div class="row"><button id="openWeb">Buka draf</button><button id="saveWeb">Simpan draf</button><button id="getWeb">Unduh HTML</button></div>',
    );
    $("openWeb").disabled = !read("webDraft", null);
    $("saveWeb").onclick = () => {
      if (save("webDraft", { html: $("html").value, css: $("css").value })) {
        $("openWeb").disabled = false;
        toast("Draf tersimpan");
      }
    };
    $("openWeb").onclick = () => {
      const data = read("webDraft", null);
      if (!data) return;
      $("html").value = data.html;
      $("css").value = data.css;
      $("run").requestSubmit();
    };
    $("getWeb").onclick = () => {
      const source =
        '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
        $("output").querySelector("iframe").srcdoc.split("<style>")[0] +
        "<style>" +
        $("css").value +
        "</style></head><body>" +
        $("html").value +
        "</body></html>";
      download(new Blob([source], { type: "text/html" }), "xen-studio.html");
    };
    $("run").requestSubmit();
  }
  if (id === "notes") {
    $("note").placeholder = "Tulis catatan atau gunakan templat…";
    box.insertAdjacentHTML(
      "afterbegin",
      '<div class="row"><button id="checklist">+ Daftar tugas</button><button id="journal">+ Jurnal</button></div>',
    );
    function append(value) {
      $("note").value += ($("note").value ? "\n" : "") + value;
      $("note").focus();
    }
    $("checklist").onclick = () => append("Tugas hari ini\n☐ \n☐ \n☐ ");
    $("journal").onclick = () =>
      append(
        new Date().toLocaleDateString("id-ID") +
          "\nHal yang aku pelajari\n\nRencana besok\n",
      );
  }
  if (id === "contact") {
    $("person").value = read("name", "");
    $("person").placeholder = "Nama lengkap";
    $("phone").placeholder = "Nomor milikmu";
  }
  if (id === "reaction") {
    $("comment").value = "Keren! Ditunggu update berikutnya.";
    $("run").insertAdjacentHTML(
      "afterend",
      '<div id="reactionText" class="result"></div>',
    );
    const update = () => {
      $("reactionText").textContent = val("reaction") + " " + val("comment");
    };
    $("comment").oninput = $("reaction").onchange = update;
    update();
  }
}
