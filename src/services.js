import { $, esc, read, save, copy, toast, link } from "./ui";
let history,
  connected = "";
async function request(mode, key, messages) {
  let r = await fetch("/api/service", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Xen-Access": key },
    body: JSON.stringify({ mode, messages }),
    signal: AbortSignal.timeout(30000),
  });
  if (!r.headers.get("content-type")?.includes("json"))
    throw Error("Layanan tidak tersedia.");
  let data = await r.json();
  if (!r.ok) throw Error(data.error);
  return data;
}
async function news(id) {
  let el = $(id);
  el.innerHTML = '<div class="card skeleton">Memuat ANTARA Teknologi…</div>';
  try {
    let r = await fetch("/api/news", { signal: AbortSignal.timeout(10000) });
    let xml = new DOMParser().parseFromString(
      await r.text(),
      "application/xml",
    );
    let items = [...xml.querySelectorAll("item")]
      .slice(0, id === "feed" ? 3 : 15)
      .map((i) => {
        let href = i.querySelector("link")?.textContent.trim();
        if (!/^https:\/\/(www\.)?antaranews\.com\//.test(href)) return "";
        return (
          '<a class="card" target="_blank" rel="noopener" href="' +
          esc(href) +
          '">' +
          esc(i.querySelector("title")?.textContent) +
          " ↗<p>" +
          esc(i.querySelector("pubDate")?.textContent || "") +
          "</p></a>"
        );
      })
      .join("");
    if (!items) throw Error();
    el.innerHTML = items;
  } catch {
    el.innerHTML =
      '<div class="card">Feed belum tersedia. <a target="_blank" rel="noopener" href="https://www.antaranews.com/tekno">Buka ANTARA ↗</a> <button id="retry' +
      id +
      '">Coba lagi</button></div>';
    el.querySelector("button").onclick = () => news(id);
  }
}
export async function services(id) {
  history ??= read("chat", []);
  if (id === "news") {
    $(id).innerHTML = '<h1>News Center</h1><div id="rss"></div>';
    return news("rss");
  }
  if (id === "feed") return news(id);
  let ai = id === "ai",
    el = $(id);
  if (el.childElementCount) return;
  el.innerHTML =
    "<h1>" +
    (ai ? "XEN AI" : "Userbot Manager") +
    '</h1><div id="log' +
    id +
    '"></div><div class="card"><p id="state' +
    id +
    '">Memeriksa layanan…</p><form hidden id="form' +
    id +
    '"><label>Kunci akses XEN<input autocomplete="off" type="password" required id="key' +
    id +
    '"></label>' +
    (ai
      ? '<textarea maxlength="4000" required id="prompt" placeholder="Tulis pertanyaan…"></textarea>'
      : '<label>Bot Telegram terdaftar<input id="handle" required pattern="@?[a-zA-Z0-9_]+" placeholder="@nama_bot"></label>') +
    '<button class="primary" id="send' +
    id +
    '">' +
    (ai ? "Kirim" : "Hubungkan") +
    '</button></form><button id="remove' +
    id +
    '">' +
    (ai ? "Hapus riwayat" : "Putus sesi lokal") +
    "</button></div>";
  $("state" + id).insertAdjacentHTML(
    "afterend",
    ai
      ? link("https://xinai.my.id", "Buka XEN AI")
      : link("https://t.me/BotFather", "Kelola di BotFather"),
  );
  let state = $("state" + id),
    form = $("form" + id),
    btn = $("send" + id),
    key = $("key" + id),
    remove = $("remove" + id),
    log = $("log" + id);
  async function draw() {
    if (!ai) {
      remove.hidden = !connected;
      log.innerHTML = read("botlog", [])
        .map((s) => "<p>" + esc(s) + "</p>")
        .join("");
      return;
    }
    remove.hidden = !history.length;
    let [{ marked }, { default: purify }] = await Promise.all([
      import("marked"),
      import("dompurify"),
    ]);
    log.innerHTML = history
      .map(
        (m, i) =>
          '<div class="card"><b>' +
          (m.role === "user" ? "Kamu" : "XEN AI") +
          "</b><div>" +
          purify.sanitize(marked.parse(m.content), {
            ALLOWED_TAGS: [
              "p",
              "strong",
              "code",
              "pre",
              "ul",
              "li",
              "ol",
              "em",
              "br",
              "h2",
              "h3",
              "blockquote",
            ],
            ALLOWED_ATTR: [],
          }) +
          '</div><button data-copy="' +
          i +
          '">Salin</button></div>',
      )
      .join("");
    log.onclick = (e) => {
      if (e.target.dataset.copy) copy(history[e.target.dataset.copy].content);
    };
  }
  draw();
  function record(s) {
    save(
      "botlog",
      [new Date().toLocaleString() + " • " + s, ...read("botlog", [])].slice(
        0,
        10,
      ),
    );
  }
  remove.onclick = () => {
    if (ai) {
      if (!confirm("Hapus percakapan lokal?")) return;
      history = [];
      save("chat", []);
    } else {
      record("Sesi ditutup");
      connected = "";
      key.value = "";
      state.textContent = "Terputus";
      form.hidden = false;
    }
    draw();
  };
  async function check() {
    try {
      let cfg = await (
        await fetch("/api/service", { signal: AbortSignal.timeout(6000) })
      ).json();
      form.hidden = !cfg[id];
      state.textContent = cfg[id]
        ? ai
          ? "Groq • Riwayat lokal. Pesan dikirim ke Groq."
          : "Telegram Bot API • Verifikasi identitas lewat getMe"
        : ai
          ? "Chat bawaan belum terhubung. Buka situs XEN AI untuk mulai ngobrol."
          : "Verifikasi bot belum terhubung. Kamu bisa mengelola bot di BotFather resmi.";
    } catch {
      state.innerHTML = "Layanan tidak terjangkau. <button>Coba lagi</button>";
      state.querySelector("button").onclick = check;
    }
  }
  check();
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (btn.disabled) return;
    btn.disabled = remove.disabled = true;
    state.textContent = "Menghubungkan…";
    try {
      if (ai) {
        let msg = { role: "user", content: $("prompt").value.trim() };
        if (!msg.content) throw Error("Tulis pesan.");
        let data = await request(id, key.value, [...history.slice(-10), msg]);
        history = [
          ...history,
          msg,
          { role: "assistant", content: data.answer },
        ].slice(-60);
        save("chat", history);
        $("prompt").value = "";
        state.textContent = "Jawaban diterima";
        await draw();
        form.scrollIntoView({ block: "end" });
      } else {
        let data = await request(id, key.value);
        if (
          data.name.toLowerCase() !==
          $("handle").value.replace(/^@/, "").toLowerCase()
        )
          throw Error("Nama bot tidak cocok");
        connected = data.name;
        record("Terverifikasi @" + connected);
        state.textContent = "Terverifikasi @" + connected;
        key.value = "";
        form.hidden = true;
        draw();
      }
    } catch (err) {
      state.textContent = err.message || "Gagal terhubung";
    } finally {
      btn.disabled = remove.disabled = false;
    }
  };
}
