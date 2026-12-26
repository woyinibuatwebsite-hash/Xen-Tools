import { helpResult } from "./help";
import { $, icon, read, save, esc, toast, copy, link, show } from "./ui";
const web = () => link("https://www.xinai.my.id/#ai", "Buka XEN AI");
const templates = [
  [
    "Video",
    "Susun storyboard video pendek. Buat urutan adegan dengan durasi, gerakan kamera, aksi, dan transisi.",
  ],
  [
    "Cerita",
    "Tulis cerita dengan tokoh orisinal, konflik yang jelas, dan penutup yang kuat.",
  ],
  [
    "Belajar",
    "Jelaskan bertahap dengan contoh sederhana, lalu buat tiga latihan dan kunci jawaban terpisah.",
  ],
  [
    "Website",
    "Buat rancangan web mobile-first dan kode HTML, CSS, dan JS. Jelaskan interaksi, aksesibilitas, serta cara mengujinya.",
  ],
];
export function studio() {
  $("ai").innerHTML =
    `<div class="toolbanner studioBanner"><h1>AI TOOLS</h1><small>Susun dan simpan prompt</small></div>
 <div class="card"><div class="typeTabs">${templates.map(([title], n) => `<button data-preset="${n}" aria-pressed="${n === 0}">${title}</button>`).join("")}</div>
 <label>Ide utama<textarea id="subject" placeholder="Contoh: pelayaran menuju pulau terapung" maxlength="1800"></textarea></label>
 <label>Detail tambahan<input id="instructions" placeholder="Gaya, durasi, bahasa, atau batasan…" maxlength="1000"></label>
 <div id="promptResult" class="result" aria-live="polite"></div>
 <div class="row"><button id="keepPrompt" class="primary">${icon("BookMarked")} Simpan</button><button id="copyPrompt">${icon("Copy")} Salin</button></div>
 <button id="usePrompt" data-go="chat" class="wide">${icon("MessagesSquare")} Bawa ke chat</button>
 ${web()}</div>
 <div class="card"><h2>Prompt tersimpan</h2><div id="shelf"></div></div>`;
  let preset = 0;
  const text = () =>
    [
      templates[preset][1],
      $("subject").value.trim(),
      $("instructions").value.trim(),
    ]
      .filter(Boolean)
      .join("\n\n");
  function refresh() {
    $("promptResult").textContent = text();
    document
      .querySelectorAll("[data-preset]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", +b.dataset.preset === preset),
      );
  }
  $("subject").oninput = $("instructions").oninput = refresh;
  document.querySelectorAll("[data-preset]").forEach(
    (b) =>
      (b.onclick = () => {
        preset = +b.dataset.preset;
        refresh();
      }),
  );
  $("keepPrompt").onclick = () => {
    if (!$("subject").value.trim()) return toast("Tulis ide utama dulu.");
    const record = {
      subject: $("subject").value.trim(),
      instructions: $("instructions").value.trim(),
      preset,
    };
    const old = read("prompts", []).filter(
      (x) => JSON.stringify(x) !== JSON.stringify(record),
    );
    if (old.length >= 40)
      return toast("Rak penuh. Hapus salah satu prompt dulu.");
    if (save("prompts", [record, ...old])) {
      shelf();
      toast("Prompt tersimpan");
    }
  };
  $("copyPrompt").onclick = () => copy(text());
  $("usePrompt").onclick = (e) => {
    if (busy) {
      e.stopPropagation();
      return toast("Tunggu jawaban selesai dulu.");
    }
    if (
      $("prompt")?.value.trim() &&
      !confirm("Ganti draf pesan dengan prompt ini?")
    ) {
      e.stopPropagation();
      return;
    }
    if ($("prompt")) $("prompt").value = text();
    else queued = text();
  };
  function shelf() {
    const prompts = read("prompts", []);
    $("shelf").innerHTML =
      prompts
        .map(
          (x, i) =>
            `<div class="listrow"><button data-reuse="${i}">${icon("ScrollText")} ${esc(x.subject.slice(0, 65))}</button><button data-forget="${i}" aria-label="Hapus prompt ${i + 1}">${icon("Trash2")}</button></div>`,
        )
        .join("") ||
      "<p>Prompt yang kamu simpan di perangkat ini muncul di sini.</p>";
    $("shelf")
      .querySelectorAll("[data-reuse]")
      .forEach(
        (b) =>
          (b.onclick = () => {
            const item = prompts[b.dataset.reuse];
            preset = item.preset;
            $("subject").value = item.subject;
            $("instructions").value = item.instructions;
            refresh();
            $("subject").focus();
          }),
      );
    $("shelf")
      .querySelectorAll("[data-forget]")
      .forEach(
        (b) =>
          (b.onclick = () => {
            if (
              save(
                "prompts",
                prompts.filter((_, i) => i !== +b.dataset.forget),
              )
            )
              shelf();
          }),
      );
  }
  refresh();
  shelf();
}
let queued = "",
  busy = false;
const modelOptions = {
  expectedInputs: [{ type: "text", languages: ["en"] }],
  expectedOutputs: [{ type: "text", languages: ["en"] }],
};
async function hasNativeModel() {
  try {
    return (
      (await globalThis.LanguageModel?.availability(modelOptions)) ===
      "available"
    );
  } catch {
    return false;
  }
}
async function browserAnswer(messages, signal) {
  const session = await globalThis.LanguageModel.create({
    ...modelOptions,
    initialPrompts: messages.slice(0, -1),
    signal,
  });
  try {
    return await session.prompt(messages.at(-1).content, { signal });
  } finally {
    session.destroy();
  }
}
export function assistant(configuration, request) {
  const archive = read("threads", null);
  const previous = read("chat", []);
  let threads =
    archive ??
    (previous.length
      ? [{ title: "Riwayat sebelumnya", messages: previous, mode: "groq" }]
      : []);
  let current = threads[0] || null,
    controller,
    render = 0;
  const modes = [];
  const root = $("chat");
  root.innerHTML = `<div class="toolbanner chatBanner"><h1>XEN AI</h1><small>Ruang percakapan</small></div>
 <div class="card chatBox"><div class="split"><button id="threads">${icon("Clock")} Riwayat</button><button id="newChat">${icon("MessagesSquare")} Chat baru</button></div>
 <h2 id="chatName"></h2><div id="messages" role="log"></div>
 <form id="ask"><label id="provider" hidden>Mesin chat<select id="engine"></select></label>
 <div class="row hints" id="hintList"><button type="button">Putar lagu</button><button type="button">Ganti tema</button><button type="button">Cara instal</button></div><p id="aiState" role="status">Memeriksa layanan…</p>
 <label id="accessField" hidden>Kunci akses XEN<input id="access" type="password" autocomplete="off" maxlength="200"></label>
 <label for="prompt">Pesan</label><textarea id="prompt" maxlength="4000" placeholder="Tulis pesan di sini…" required></textarea>
 <div class="row"><button id="sendAI" class="primary" hidden>${icon("Send")} Kirim</button>
 <button type="button" id="stopAI" hidden>Hentikan</button><button type="button" id="copyDraft">${icon("Copy")} Salin</button><button type="button" data-go="ai">${icon("Sparkles")} AI Tools</button></div></form>
 <div class="split external">${web()}<button id="recheck" aria-label="Cek ulang layanan">${icon("RefreshCw")}</button></div>
 <small class="muted">Salin pesan lalu tempel di situs XEN AI. Chat situs dan riwayat di sini terpisah.</small></div>`;
  $("prompt").value = queued;
  queued = "";
  const status = $("aiState"),
    engine = $("engine"),
    field = $("access");
  function updateMode() {
    const enabled = !!engine.value,
      groq = engine.value === "groq";
    $("accessField").hidden = !groq;
    field.required = groq;
    $("sendAI").hidden = !enabled;
    $("provider").hidden = !enabled;
    $("newChat").hidden = !enabled;
    $("threads").hidden = !threads.length;
    $("hintList").hidden = engine.value !== "guide";
    $("sendAI").innerHTML =
      icon(engine.value === "guide" ? "Compass" : "Send") +
      (engine.value === "guide" ? "Cari" : "Kirim");
    if (engine.value === "guide") {
      status.textContent =
        "Panduan lokal mencari petunjuk fitur Xen-Apk. Untuk pertanyaan umum, buka situs XEN AI.";
      return;
    }
    status.textContent = groq
      ? "Groq akan menerima pesan dan konteks chat ini."
      : enabled
        ? "Model terpasang di browser ini. Gunakan bahasa Inggris."
        : "Chat bawaan belum tersedia di sini. Kamu bisa menyiapkan pesan untuk situs XEN AI.";
  }
  async function check() {
    $("recheck").disabled = true;
    status.textContent = "Memeriksa layanan…";
    const [server, native] = await Promise.all([
      configuration().catch(() => null),
      hasNativeModel(),
    ]);
    modes.length = 0;
    if (native) modes.push(["local", "Di perangkat · English"]);
    if (server?.ai) modes.push(["groq", "Groq · Server XEN"]);
    modes.push(["guide", "Panduan lokal · Offline"]);
    engine.innerHTML = modes
      .map(([id, label]) => `<option value="${id}">${label}</option>`)
      .join("");
    if (current && modes.some(([k]) => k === current.mode))
      engine.value = current.mode;
    updateMode();
    if (!server && !native)
      status.textContent =
        "Server tidak terjangkau. Panduan lokal tetap bisa mencari petunjuk fitur Xen-Apk.";
    $("recheck").disabled = false;
  }
  async function draw() {
    const lines = current?.messages || [],
      id = ++render;
    const log = $("messages");
    $("chatName").textContent = current?.title || "";
    $("threads").hidden = !threads.length;
    if (!lines.length) {
      log.replaceChildren();
      return;
    }
    let format = (s) => esc(s);
    try {
      const [{ marked }, { default: purify }] = await Promise.all([
        import("marked"),
        import("dompurify"),
      ]);
      format = (s) =>
        purify.sanitize(marked.parse(s), {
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
        });
    } catch {}
    if (id !== render) return;
    log.innerHTML = lines
      .map(
        (m, i) =>
          `<article class="bubble ${m.role === "user" ? "outgoing" : ""}"><div class="split"><b>${m.role === "user" ? "Kamu" : current.mode === "guide" ? "Panduan lokal" : "XEN AI"}</b><button data-message="${i}" aria-label="Salin pesan ${i + 1}">${icon("Copy")}</button></div>${format(m.content)}${m.route ? '<button class="jump" data-go="' + esc(m.route) + '">Buka ' + esc(m.label) + icon("ArrowRight") + "</button>" : ""}</article>`,
      )
      .join("");
    log
      .querySelectorAll("[data-message]")
      .forEach(
        (b) => (b.onclick = () => copy(lines[b.dataset.message].content)),
      );
    log.scrollTop = log.scrollHeight;
  }
  function persist() {
    if (save("threads", threads) && !archive && previous.length)
      save("chat", []);
  }
  function select(thread) {
    current = thread;
    if (current && modes.some(([k]) => k === current.mode))
      engine.value = current.mode;
    updateMode();
    draw();
  }
  $("threads").onclick = () => {
    show(
      "<h2>Riwayat chat</h2>" +
        threads
          .map(
            (it, i) =>
              `<div class="listrow"><button data-thread="${i}">${esc(it.title)}</button><button aria-label="Hapus chat ${i + 1}" data-erase="${i}">${icon("Trash2")}</button></div>`,
          )
          .join(""),
    );
    document.querySelectorAll("[data-thread]").forEach(
      (b) =>
        (b.onclick = () => {
          select(threads[b.dataset.thread]);
          $("modal").close();
        }),
    );
    document.querySelectorAll("[data-erase]").forEach(
      (b) =>
        (b.onclick = () => {
          if (!confirm("Hapus percakapan ini dari browser?")) return;
          const [removed] = threads.splice(+b.dataset.erase, 1);
          persist();
          $("modal").close();
          if (removed === current) select(null);
          else draw();
        }),
    );
  };
  $("newChat").onclick = () => {
    select(null);
    $("prompt").focus();
  };
  $("hintList")
    .querySelectorAll("button")
    .forEach(
      (b) =>
        (b.onclick = () => {
          if (busy) return;
          $("prompt").value = b.textContent;
          $("ask").requestSubmit();
        }),
    );
  $("copyDraft").onclick = () => copy($("prompt").value);
  engine.onchange = () => {
    if (current && current.mode !== engine.value) current = null;
    draw();
    updateMode();
  };
  $("recheck").onclick = check;
  $("stopAI").onclick = () => controller?.abort();
  $("ask").onsubmit = async (e) => {
    e.preventDefault();
    if (busy || !engine.value) return;
    const text = $("prompt").value.trim(),
      mode = engine.value;
    if (!text) return toast("Tulis pesan dulu.");
    if (current && current.mode !== mode) select(null);
    if (!current && threads.length >= 25)
      return toast("Hapus satu chat untuk membuka percakapan baru.");
    const msg = { role: "user", content: text },
      payload = [...(current?.messages || []).slice(-10), msg];
    const fields = [
      engine,
      $("threads"),
      $("newChat"),
      $("sendAI"),
      $("recheck"),
      $("prompt"),
      field,
    ];
    busy = true;
    fields.forEach((x) => (x.disabled = true));
    $("stopAI").hidden = false;
    controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      mode === "local" ? 90000 : 30000,
    );
    status.textContent = "Menyiapkan jawaban…";
    try {
      const found = mode === "guide" ? helpResult(text) : null;
      const answer = found
        ? found.content
        : mode === "local"
          ? await browserAnswer(payload, controller.signal)
          : (await request("ai", field.value, payload, controller.signal))
              .answer;
      if (controller.signal.aborted) throw Error();
      if (typeof answer !== "string" || !answer.trim())
        throw Error("Jawaban kosong. Silakan ulangi.");
      current ??= { title: text.slice(0, 55), mode, messages: [] };
      current.messages = [
        ...current.messages,
        msg,
        { role: "assistant", content: answer, ...found },
      ].slice(-60);
      threads = [current, ...threads.filter((t) => t !== current)];
      persist();
      $("prompt").value = "";
      updateMode();
      await draw();
      if (!root.hidden) $("messages").scrollIntoView({ block: "nearest" });
    } catch (err) {
      status.textContent = controller.signal.aborted
        ? "Permintaan berhenti. Draf tetap tersimpan di kotak pesan."
        : err.message;
    } finally {
      clearTimeout(timeout);
      busy = false;
      fields.forEach((x) => (x.disabled = false));
      $("stopAI").hidden = true;
    }
  };
  draw();
  check();
}
