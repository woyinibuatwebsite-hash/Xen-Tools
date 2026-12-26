import { $, read, save, esc, icon, toast, copy, link } from "./ui";
const templates = [
  [
    "Umum",
    [
      ["start", "Buka menu utama"],
      ["help", "Baca panduan penggunaan"],
      ["info", "Tentang bot ini"],
    ],
  ],
  [
    "Komunitas",
    [
      ["start", "Selamat datang"],
      ["jadwal", "Lihat jadwal kegiatan"],
      ["aturan", "Baca aturan komunitas"],
      ["kontak", "Kontak pengurus"],
    ],
  ],
  [
    "Belajar",
    [
      ["start", "Mulai belajar"],
      ["materi", "Daftar materi"],
      ["kuis", "Mulai latihan soal"],
    ],
  ],
];
export function botCenter(configuration, request) {
  const root = $("bot");
  root.innerHTML = `<div class="toolbanner botBanner"><h1>USERBOT MANAGER</h1><small>Telegram · Editor perintah</small></div>
 <div class="card"><h2>Bot milikmu</h2>
 <label>Username Telegram<input id="handle" placeholder="@nama_bot" autocomplete="off" maxlength="33"></label>
 <div class="row"><button id="saveBot" class="primary">${icon("BookMarked")} Simpan lokal</button>${link("https://t.me/BotFather", "BotFather")}</div>
 <div id="savedBots" class="savedBots"></div>
 <p class="notice" id="botStatus" role="status">Memeriksa koneksi…</p>
 <form id="verifyBot" hidden><label>Kunci akses XEN<input type="password" id="botKey" required autocomplete="off" maxlength="200"></label><button class="primary wide">Verifikasi identitas bot</button></form>
 <button id="disconnect" hidden>${icon("LogOut")} Putus sesi</button>
 <button id="retryBot" hidden>${icon("RefreshCw")} Periksa lagi</button></div>
 <div class="card"><h2>Daftar perintah</h2><p>Pilih contoh atau tulis perintah sendiri. Draf tersimpan di perangkat ini.</p>
 <div class="typeTabs">${templates.map(([name], i) => `<button data-example="${i}">${name}</button>`).join("")}</div>
 <form id="commands"><label>Perintah<input id="command" required maxlength="33" placeholder="/menu" autocapitalize="off" autocomplete="off"></label><label>Deskripsi<input id="meaning" required maxlength="256" placeholder="Buka menu utama"></label>
 <button class="primary wide">Tambah atau perbarui</button></form>
 <div id="cmdRows"></div><div class="result" id="formatted"></div><button class="wide" id="copyCommands">${icon("Copy")} Salin untuk BotFather</button>
 <p class="notice">Di BotFather, pilih /setcommands dan bot milikmu lalu tempel daftar ini. Bot perlu menangani perintah tersebut di servernya.</p></div><div class="card" id="botHistory"></div>`;
  const status = $("botStatus"),
    handle = $("handle");
  const username = () => handle.value.trim().replace(/^@/, "").toLowerCase();
  let list = read("myBots", []),
    commands = read("botCommands", templates[0][1]);
  function log(event) {
    if (event)
      save(
        "botlog",
        [
          new Date().toLocaleString("id-ID") + " · " + event,
          ...read("botlog", []),
        ].slice(0, 15),
      );
    const entries = read("botlog", []);
    $("botHistory").hidden = !entries.length;
    $("botHistory").innerHTML =
      "<h3>Aktivitas lokal</h3>" +
      entries.map((x) => "<p>" + esc(x) + "</p>").join("");
  }
  function bots() {
    $("savedBots").innerHTML = list
      .map(
        (name, i) =>
          `<div class="listrow"><button data-fill="${i}">@${esc(name)}</button>${link("https://t.me/" + encodeURIComponent(name), "Buka")}<button data-del="${i}" aria-label="Hapus @${esc(name)}">${icon("Trash2")}</button></div>`,
      )
      .join("");
    root.querySelectorAll("[data-fill]").forEach(
      (b) =>
        (b.onclick = () => {
          handle.value = "@" + list[b.dataset.fill];
        }),
    );
    root.querySelectorAll("[data-del]").forEach(
      (b) =>
        (b.onclick = () => {
          const [removed] = list.splice(+b.dataset.del, 1);
          save("myBots", list);
          log("Hapus dari daftar @" + removed);
          bots();
        }),
    );
  }
  function valid(name) {
    return /^[a-z][a-z0-9_]{1,28}bot$/.test(name);
  }
  $("saveBot").onclick = () => {
    const name = username();
    if (!valid(name))
      return toast("Isi username 5–32 karakter yang berakhir dengan bot.");
    if (list.includes(name)) return toast("Bot sudah tersimpan.");
    if (list.length >= 30) return toast("Hapus salah satu bot dulu.");
    list = [name, ...list];
    if (save("myBots", list)) {
      log("Simpan @" + name);
      bots();
      toast("Tersimpan di daftar lokal");
    }
  };
  async function check() {
    $("retryBot").hidden = true;
    status.textContent = "Memeriksa layanan…";
    try {
      const cfg = await configuration();
      $("verifyBot").hidden = !cfg.bot;
      status.textContent = cfg.bot
        ? "Siap memeriksa bot yang terdaftar di server XEN."
        : "Verifikasi Telegram belum aktif. Kamu tetap bisa menyiapkan perintah di bawah.";
      $("retryBot").hidden = cfg.bot;
    } catch {
      status.textContent = "Verifikasi offline. Editor tetap bisa dipakai.";
      $("retryBot").hidden = false;
    }
  }
  $("retryBot").onclick = check;
  $("verifyBot").onsubmit = async (e) => {
    e.preventDefault();
    const name = username();
    if (!valid(name)) return toast("Periksa username bot.");
    const send = e.target.querySelector("button");
    if (send.disabled) return;
    send.disabled = true;
    handle.disabled = true;
    status.textContent = "Memeriksa dengan Telegram…";
    try {
      const data = await request("bot", $("botKey").value);
      if (data.name?.toLowerCase() !== name)
        throw Error("Nama bot tidak cocok dengan bot di server.");
      status.textContent = "Terverifikasi @" + name;
      $("disconnect").hidden = false;
      $("verifyBot").hidden = true;
      log("Terverifikasi @" + name);
    } catch (err) {
      status.textContent = err.message;
    } finally {
      send.disabled = false;
      handle.disabled = false;
      $("botKey").value = "";
    }
  };
  $("disconnect").onclick = () => {
    log("Sesi verifikasi ditutup");
    status.textContent = "Sesi ditutup.";
    $("verifyBot").hidden = false;
    $("disconnect").hidden = true;
  };
  function draw() {
    $("cmdRows").innerHTML = commands
      .map(
        ([cmd, desc], i) =>
          `<div class="listrow"><button data-edit="${i}"><b>/${esc(cmd)}</b> ${esc(desc)}</button><button data-drop="${i}" aria-label="Hapus perintah ${esc(cmd)}">${icon("X")}</button></div>`,
      )
      .join("");
    $("formatted").textContent = commands
      .map(([cmd, desc]) => cmd + " - " + desc)
      .join("\n");
    $("formatted").hidden = $("copyCommands").hidden = !commands.length;
    root.querySelectorAll("[data-edit]").forEach(
      (b) =>
        (b.onclick = () => {
          const [n, d] = commands[b.dataset.edit];
          $("command").value = "/" + n;
          $("meaning").value = d;
          $("meaning").focus();
        }),
    );
    root.querySelectorAll("[data-drop]").forEach(
      (b) =>
        (b.onclick = () => {
          commands = commands.filter((_, i) => i !== +b.dataset.drop);
          save("botCommands", commands);
          draw();
        }),
    );
  }
  function merge(items) {
    const next = Array.from(new Map([...commands, ...items]));
    if (next.length > 100) return toast("Maksimal 100 perintah.");
    if (save("botCommands", next)) {
      commands = next;
      draw();
      $("commands").reset();
    }
  }
  $("commands").onsubmit = (e) => {
    e.preventDefault();
    const cmd = $("command").value.trim().replace(/^\//, "").toLowerCase(),
      desc = $("meaning").value.trim();
    if (!/^[a-z0-9_]{1,32}$/.test(cmd) || !desc)
      return toast(
        "Gunakan huruf a–z, angka atau garis bawah dan isi deskripsi.",
      );
    merge([[cmd, desc]]);
  };
  root
    .querySelectorAll("[data-example]")
    .forEach(
      (b) =>
        (b.onclick = () =>
          merge(
            templates[b.dataset.example][1].filter(
              ([name]) => !commands.some((c) => c[0] === name),
            ),
          )),
    );
  $("copyCommands").onclick = () => copy($("formatted").textContent);
  if (list.length) handle.value = "@" + list[0];
  check();
  bots();
  draw();
  log();
}
