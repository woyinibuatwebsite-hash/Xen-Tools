import "./player.css";
import { $, icon, esc, button, toast } from "./ui";
const keyOf = (f) => [f.name, f.size, f.lastModified].join("|");
const normalize = (s) =>
  s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().trim();
const format = (s) =>
  Number.isFinite(s)
    ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0")
    : "0:00";
export function initPlayer() {
  let queue = [],
    current,
    url,
    art,
    shuffle = false,
    generation = 0,
    error = "",
    indexing = false;
  const music = $("music");
  music.innerHTML = `<div class="player-title"><h1>XEN MUSIC</h1>${button("full", "Maximize", "Layar penuh")}</div>
 <div class="card player">
 <div class="album"><div id="disc"></div></div>
 <div class="now"><div id="songinfo"><h2 id="track">Pilih audio lokal</h2><p id="artist">Lagu tetap di perangkatmu</p></div>
 <audio id="audio" preload="metadata"></audio>
 <label class="scrub"><input type="range" aria-label="Posisi lagu" id="seek" min="0" max="1000" value="0" disabled><span id="elapsed">0:00</span><span id="duration">0:00</span></label>
 <div class="transport">${[
   ["mix", "Shuffle", "Acak"],
   ["back", "SkipBack", "Sebelumnya"],
   ["play", "Play", "Putar atau jeda"],
   ["forward", "SkipForward", "Berikutnya"],
   ["repeat", "Repeat", "Ulangi lagu"],
 ]
   .map((args) => button(...args))
   .join("")}</div>
 <label class="volume">Volume<input type="range" aria-label="Volume" id="vol" min="0" max="1" step=".01" value="1"><span id="level">100%</span></label></div></div>
 <div class="card library"><div class="split"><h2>Playlist <small id="total"></small></h2><button id="addAudio" class="primary">${icon("FileAudio")} Tambah</button></div>
 <input hidden id="files" type="file" accept="audio/*" multiple>
 <button class="themeSong wide" id="originalTrack">${icon("Play")}<span><b>Layar Malam</b><small>XEN APK · Instrumental · 0:32</small></span></button><input id="filterMusic" type="search" placeholder="Cari judul atau nama artis…" aria-label="Cari di playlist">
 <div id="playlist"></div></div>`;
  $("mini").innerHTML =
    '<button data-go="music" id="playing"></button>' +
    button("toggle", "Play", "Putar atau jeda") +
    button("skipTrack", "SkipForward", "Lagu berikutnya") +
    button("hideMini", "X", "Tutup pemutar mini");
  const audio = $("audio"),
    picker = $("files"),
    ms = navigator.mediaSession;
  function matches(text) {
    const term = normalize(text);
    return queue.filter((item) =>
      normalize(
        item.title + " " + item.artist + " " + (item.file?.name || ""),
      ).includes(term),
    );
  }
  function state() {
    const active = !audio.paused;
    for (const id of ["toggle", "play", "introPlay"]) {
      if (!$(id)) continue;
      $(id).innerHTML = icon(active ? "Pause" : "Play");
      $(id).setAttribute("aria-label", active ? "Jeda" : "Putar");
    }
    $("disc").classList.toggle("spin", active);
    $("entry").classList.toggle("listening", active);
    if ($("selected"))
      $("selected").textContent =
        error ||
        (current
          ? [current.title, current.artist].filter(Boolean).join(" · ")
          : "XEN AUDIO · SIAP MEMUTAR");
    if ($("gateControls")) $("gateControls").hidden = !current;
    if (ms)
      ms.playbackState = !current ? "none" : active ? "playing" : "paused";
  }
  function playlist() {
    const items = matches($("filterMusic").value);
    $("total").textContent = queue.length + " lagu";
    $("playlist").innerHTML = items.length
      ? items
          .map(
            (item) =>
              `<div class="song ${current === item ? "current" : ""}"><button data-index="${item.id}">${icon(item === current ? "Disc3" : "Music2")}<span><b>${esc(item.title)}</b><small>${esc(item.artist || item.file?.name || "")}</small></span></button><button data-remove="${item.id}" aria-label="Hapus ${esc(item.title)} dari playlist">${icon("X")}</button></div>`,
          )
          .join("")
      : "<p>" +
        (queue.length
          ? "Lagu tidak ditemukan."
          : "Tambah audio untuk mulai mendengarkan.") +
        "</p>";
  }
  function time() {
    const d = audio.duration,
      ready = Number.isFinite(d) && d > 0;
    $("seek").disabled = !ready;
    $("seek").value = ready ? (audio.currentTime / d) * 1000 : 0;
    $("elapsed").textContent = format(audio.currentTime);
    $("duration").textContent = format(d);
  }
  function info() {
    $("track").textContent = $("playing").textContent =
      current?.title || "Pilih audio lokal";
    $("artist").textContent =
      error ||
      current?.artist ||
      (current ? "Audio lokal" : "Lagu tetap di perangkatmu");
    if (ms && window.MediaMetadata)
      ms.metadata = current
        ? new MediaMetadata({ title: current.title, artist: current.artist })
        : null;
    state();
  }
  function release() {
    if (url) URL.revokeObjectURL(url);
    if (art) URL.revokeObjectURL(art);
    url = art = null;
    $("disc").style.backgroundImage = "";
  }
  async function play() {
    const item = current;
    try {
      await audio.play();
    } catch (e) {
      if (item === current && e.name !== "AbortError") {
        error =
          e.name === "NotAllowedError"
            ? "Tekan putar untuk memulai"
            : "Audio tidak dapat diputar. Pilih lagu lain.";
        info();
      }
    }
  }
  function select(item, auto = true) {
    generation++;
    audio.pause();
    release();
    current = item;
    error = "";
    if (!item) {
      audio.removeAttribute("src");
      audio.load();
      $("mini").hidden = true;
    } else {
      audio.src = item.original
        ? "/layar-malam.mp3"
        : (url = URL.createObjectURL(item.file));
      $("mini").hidden = false;
      if (auto) play();
      else audio.load();
      if (!item.original) cover(item, generation);
    }
    time();
    info();
    playlist();
  }
  async function metadata(file) {
    const m = await import("jsmediatags/dist/jsmediatags.min.js");
    return new Promise((ok, no) =>
      (window.jsmediatags || m.default).read(file, {
        onSuccess: (r) => ok(r.tags),
        onError: no,
      }),
    );
  }
  async function cover(item, n) {
    try {
      const tags = await metadata(item.file);
      if (generation !== n) return;
      if (
        tags.picture?.data?.length < 6000000 &&
        /^image\/(png|jpeg|jpg|webp)$/i.test(tags.picture.format)
      ) {
        art = URL.createObjectURL(
          new Blob([new Uint8Array(tags.picture.data)], {
            type: tags.picture.format,
          }),
        );
        $("disc").style.backgroundImage = "url(" + art + ")";
      }
    } catch {}
  }
  async function index() {
    if (indexing) return;
    indexing = true;
    try {
      for (
        let next = queue.find((x) => !x.read);
        next;
        next = queue.find((x) => !x.read)
      ) {
        next.read = true;
        try {
          const tags = await metadata(next.file);
          if (tags.title) next.title = String(tags.title).slice(0, 300);
          if (tags.artist) next.artist = String(tags.artist).slice(0, 300);
          if (current === next) info();
        } catch {}
      }
    } finally {
      indexing = false;
      playlist();
    }
  }
  let serial = 0;
  function playOriginal() {
    let existing = queue.find((item) => item.original);
    if (!existing) {
      existing = {
        original: true,
        title: "Layar Malam",
        artist: "XEN APK",
        id: serial++,
        read: true,
      };
      queue.push(existing);
    }
    $("filterMusic").value = "";
    select(existing);
  }
  $("originalTrack").onclick = playOriginal;
  picker.onchange = () => {
    const files = [...picker.files];
    picker.value = "";
    if (!files.length) return;
    const known = new Set(
      queue.filter((item) => item.file).map((item) => keyOf(item.file)),
    );
    let first;
    for (const file of files) {
      if (known.has(keyOf(file))) continue;
      known.add(keyOf(file));
      const item = { file, title: file.name, artist: "", id: serial++ };
      queue.push(item);
      first ??= item;
    }
    $("filterMusic").value = "";
    const term = $("gateSearch")?.value.trim();
    const found = term ? matches(term)[0] : null;
    if (term && !found) {
      error = "Belum ketemu. Pilih Cari & Putar lagi setelah judul terbaca.";
      info();
      playlist();
    } else if (found || !current) select(found || first || queue[0]);
    else {
      playlist();
      toast(first ? "Lagu ditambahkan" : "Lagu sudah ada di playlist");
    }
    index();
  };
  function toggle() {
    if (!current) return queue.length ? select(queue[0]) : playOriginal();
    if (audio.paused) play();
    else audio.pause();
  }
  function skip(direction) {
    if (!queue.length) return playOriginal();
    const delta =
      direction +
      (direction > 0 && shuffle
        ? Math.floor(Math.random() * (queue.length - 1))
        : 0);
    select(
      queue[(queue.indexOf(current) + delta + queue.length) % queue.length],
    );
  }
  audio.onplay = () => {
    $("mini").hidden = false;
    error = "";
    info();
  };
  audio.onpause = state;
  audio.onerror = () => {
    if (current) {
      error = "Format audio tidak didukung";
      info();
    }
  };
  audio.ontimeupdate = audio.ondurationchange = time;
  audio.onended = () => skip(1);
  $("seek").oninput = (e) => {
    if (Number.isFinite(audio.duration))
      audio.currentTime = (e.target.value * audio.duration) / 1000;
  };
  $("hideMini").onclick = () => {
    audio.pause();
    $("mini").hidden = true;
  };
  $("mix").onclick = () => {
    $("mix").setAttribute("aria-pressed", (shuffle = !shuffle));
  };
  $("repeat").onclick = () => {
    $("repeat").setAttribute("aria-pressed", (audio.loop = !audio.loop));
  };
  $("addAudio").onclick = () => picker.click();
  $("filterMusic").oninput = playlist;
  $("play").onclick = $("toggle").onclick = toggle;
  $("back").onclick = () => skip(-1);
  $("forward").onclick = $("skipTrack").onclick = () => skip(1);
  $("full").onclick = () => {
    $("full").innerHTML = icon(
      music.classList.toggle("full") ? "Minimize" : "Maximize",
    );
  };
  $("vol").oninput = (e) => {
    audio.volume = +e.target.value;
    $("level").textContent = Math.round(audio.volume * 100) + "%";
  };
  $("playlist").onclick = (e) => {
    const data = e.target.closest("button")?.dataset;
    if (!data) return;
    const pos = queue.findIndex(
      (x) => x.id === Number(data.index ?? data.remove),
    );
    if (pos < 0) return;
    if (data.index !== undefined) return select(queue[pos]);
    const [gone] = queue.splice(pos, 1);
    if (gone === current) select(queue[pos % queue.length], !audio.paused);
    else playlist();
  };
  if (ms)
    for (const [k, fn] of Object.entries({
      play,
      pause: () => audio.pause(),
      nexttrack: () => skip(1),
      previoustrack: () => skip(-1),
    }))
      try {
        ms.setActionHandler(k, fn);
      } catch {}
  playlist();
  return function gate() {
    $("choose").onclick = () => picker.click();
    $("introOriginal").onclick = playOriginal;
    $("gateQuery").onsubmit = (e) => {
      e.preventDefault();
      const term = normalize($("gateSearch").value);
      if (term && "layar malam xen apk".includes(term)) return playOriginal();
      if (!queue.length) return term ? picker.click() : playOriginal();
      const match = matches($("gateSearch").value)[0];
      if (match) select(match);
      else {
        error = "Lagu tidak ditemukan di playlist.";
        state();
      }
    };
    $("introPlay").onclick = toggle;
    $("introBack").onclick = () => skip(-1);
    $("introNext").onclick = () => skip(1);
    state();
  };
}
