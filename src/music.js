import { $, esc, icon, toast, button } from "./ui";
export function initPlayer() {
  let list = [],
    i = 0,
    url,
    art,
    shuffle = false;
  $("music").innerHTML =
    '<h1>Music Center</h1><div class="card player"><div id="disc"></div><h2 id="track">Pilih audio lokal</h2><p id="artist"></p><audio controls id="audio" preload="metadata"></audio><div class="row">' +
    [
      ["mix", "Shuffle", "Acak"],
      ["back", "SkipBack", "Sebelumnya"],
      ["play", "Play", "Putar / jeda"],
      ["forward", "SkipForward", "Berikutnya"],
      ["repeat", "Repeat", "Ulang"],
      ["full", "Maximize", "Layar penuh"],
    ]
      .map((a) => button(...a))
      .join("") +
    '</div><label>Volume<input type="range" id="vol" min="0" max="1" step=".01" value="1"></label><label>Playlist lokal<input id="files" type="file" accept="audio/*" multiple></label><div id="playlist"></div></div>';
  $("mini").innerHTML =
    '<button data-go="music" id="playing"></button>' +
    button("toggle", "Play", "Putar / jeda") +
    button("skipTrack", "SkipForward", "Lagu berikutnya") +
    button("hideMini", "X", "Tutup pemutar mini");
  let a = $("audio"),
    ms = navigator.mediaSession;
  function state() {
    for (let k of ["toggle", "play"])
      $(k).innerHTML = icon(a.paused ? "Play" : "Pause");
    $("disc").classList.toggle("spin", !a.paused);
  }
  $("hideMini").onclick = () => {
    a.pause();
    $("mini").hidden = true;
  };
  a.onplay = () => {
    $("mini").hidden = false;
    state();
  };
  a.onpause = state;
  a.onerror = () => toast("Format audio tidak didukung");
  function toggle() {
    if (!list.length) return $("files").click();
    if (a.paused) a.play().catch(() => toast("Tekan putar pada audio"));
    else a.pause();
  }
  $("toggle").onclick = $("play").onclick = toggle;
  function load(j) {
    if (!list.length) return toast("Pilih lagu dahulu");
    i = (j + list.length) % list.length;
    let f = list[i];
    if (url) URL.revokeObjectURL(url);
    if (art) URL.revokeObjectURL(art);
    a.src = url = URL.createObjectURL(f);
    $("mini").hidden = false;
    $("track").textContent = $("playing").textContent = f.name;
    $("artist").textContent = "";
    $("disc").style.backgroundImage = "";
    if (ms && window.MediaMetadata)
      ms.metadata = new MediaMetadata({ title: f.name });
    a.play().catch(() => toast("Tekan putar untuk memulai"));
    import("jsmediatags/dist/jsmediatags.min.js")
      .then((m) =>
        (window.jsmediatags || m.default).read(f, {
          onSuccess({ tags }) {
            if (list[i] !== f) return;
            $("track").textContent = $("playing").textContent =
              tags.title || f.name;
            $("artist").textContent = tags.artist || "";
            if (tags.picture) {
              art = URL.createObjectURL(
                new Blob([new Uint8Array(tags.picture.data)], {
                  type: tags.picture.format,
                }),
              );
              $("disc").style.backgroundImage = "url(" + art + ")";
            }
          },
          onError() {},
        }),
      )
      .catch(() => {});
    $("playlist").innerHTML = list
      .map(
        (f, k) =>
          '<button data-index="' +
          k +
          '" class="' +
          (k === i ? "primary" : "") +
          '">' +
          (k + 1) +
          ". " +
          esc(f.name) +
          "</button>",
      )
      .join("");
  }
  $("files").onchange = (e) => {
    if (e.target.files.length) {
      list = [...e.target.files];
      load(0);
    }
  };
  $("playlist").onclick = (e) => {
    if (e.target.dataset.index) load(+e.target.dataset.index);
  };
  $("mix").onclick = () => {
    $("mix").setAttribute("aria-pressed", (shuffle = !shuffle));
  };
  $("repeat").onclick = () => {
    $("repeat").setAttribute("aria-pressed", (a.loop = !a.loop));
  };
  $("vol").oninput = (e) => (a.volume = Number(e.target.value));
  $("back").onclick = () => load(i - 1);
  a.onended =
    $("skipTrack").onclick =
    $("forward").onclick =
      () =>
        load(
          i + 1 + (shuffle ? Math.floor(Math.random() * (list.length - 1)) : 0),
        );
  $("full").onclick = () => {
    let on = $("music").classList.toggle("full");
    $("full").innerHTML = icon(on ? "Minimize" : "Maximize");
  };
  if (ms)
    for (let [action, fn] of Object.entries({
      play: () => a.play(),
      pause: () => a.pause(),
      previoustrack: $("back").onclick,
      nexttrack: a.onended,
    }))
      try {
        ms.setActionHandler(action, fn);
      } catch {}
}
