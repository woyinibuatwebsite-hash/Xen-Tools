import { $, esc, icon, read, save, toast, copy } from "./ui";
const lines = (s) => s.split(/\r?\n/),
  chars = (s) => Array.from(s);
const field = (id, name, type = "text", value = "") =>
  "<label>" +
  name +
  '<input id="' +
  id +
  '" type="' +
  type +
  '" value="' +
  value +
  '"></label>';
const pick = (id, list) =>
  '<select aria-label="' +
  id +
  '" id="' +
  id +
  '">' +
  list.map((x) => "<option>" + x + "</option>").join("") +
  "</select>";
const num = (id) => {
  let s = $(id).value.trim();
  if (!s || !Number.isFinite(+s)) throw Error("Isi angka yang valid");
  return +s;
};
const integer = (id, a, b) => {
  let n = num(id);
  if (!Number.isInteger(n) || n < a || n > b)
    throw Error("Gunakan bilangan bulat " + a + " – " + b);
  return n;
};
const units = {
  Panjang: { mm: 0.001, cm: 0.01, m: 1, km: 1000, ft: 0.3048, in: 0.0254 },
  Massa: { mg: 0.001, g: 1, kg: 1000, lb: 453.59237 },
  Waktu: { detik: 1, menit: 60, jam: 3600, hari: 86400 },
  Data: {
    B: 1,
    KB: 1e3,
    MB: 1e6,
    GB: 1e9,
    KiB: 1024,
    MiB: 1048576,
    GiB: 1073741824,
  },
};
function calc(s) {
  let a = s.match(/\d*\.?\d+|[()+*/-]/g) || [],
    i = 0;
  if (a.length > 300 || a.join("") !== s.replace(/\s/g, ""))
    throw Error("Ekspresi tidak valid");
  function factor() {
    let t = a[i++];
    if (t === "-") return -factor();
    if (t === "(") {
      let x = sum();
      if (a[i++] !== ")") throw Error("Cek kurung");
      return x;
    }
    return Number(t);
  }
  function mul() {
    let x = factor();
    while (["*", "/"].includes(a[i]))
      x = a[i++] === "*" ? x * factor() : x / factor();
    return x;
  }
  function sum() {
    let x = mul();
    while (["+", "-"].includes(a[i]))
      x = a[i++] === "+" ? x + mul() : x - mul();
    return x;
  }
  let x = sum();
  if (i !== a.length || !Number.isFinite(x)) throw Error("Periksa perhitungan");
  return x;
}
function regex(s) {
  return new Promise((ok, no) => {
    let w = new Worker(new URL("./regex.js", import.meta.url)),
      t = setTimeout(() => {
        w.terminate();
        no(Error("Pola terlalu berat"));
      }, 800);
    w.onmessage = (e) => {
      clearTimeout(t);
      w.terminate();
      ok(e.data);
    };
    w.postMessage([s, $("pattern").value, $("flags").value]);
  });
}
const digest = async (s, n) =>
  Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-" + n, new TextEncoder().encode(s)),
    ),
    (x) => x.toString(16).padStart(2, "0"),
  ).join("");
const transform = [
  (s) => s.toUpperCase(),
  (s) => s.toLowerCase(),
  (s) => s.trim().split(/\s+/).filter(Boolean).length,
  (s) => chars(s).length,
  (s) => chars(s).reverse().join(""),
  (s) => [...new Set(lines(s))].join("\n"),
  (s) =>
    lines(s)
      .sort(new Intl.Collator("id", { numeric: true }).compare)
      .join("\n"),
  (s) => JSON.stringify(JSON.parse(s), null, 2),
  (s) => {
    JSON.parse(s);
    return "JSON valid";
  },
  (s) =>
    btoa(
      Array.from(new TextEncoder().encode(s), (b) =>
        String.fromCharCode(b),
      ).join(""),
    ),
  (s) =>
    new TextDecoder("utf-8", { fatal: true }).decode(
      Uint8Array.from(atob(s), (x) => x.charCodeAt(0)),
    ),
  encodeURIComponent,
  decodeURIComponent,
  (s) => {
    let f = document.createElement("iframe");
    f.title = "Preview";
    f.sandbox = "";
    f.srcdoc =
      "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none';style-src 'unsafe-inline';img-src data:\">" +
      s;
    $("visual").replaceChildren(f);
    return s;
  },
  async (s) => (await import("js-beautify")).default.css(s),
  async (s) => (await import("js-beautify")).default.js(s),
  () => crypto.randomUUID(),
  (s) =>
    new Date(
      /^-?\d+$/.test(s)
        ? Number(s) * (s.replace("-", "").length <= 10 ? 1000 : 1)
        : s,
    ).toISOString() +
    " • " +
    Date.parse(
      new Date(
        /^-?\d+$/.test(s)
          ? Number(s) * (s.replace("-", "").length <= 10 ? 1000 : 1)
          : s,
      ).toISOString(),
    ) /
      1000,
  regex,
  () => {
    let pool =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?";
    return Array.from(
      crypto.getRandomValues(new Uint8Array(integer("size", 8, 128))),
      (n) => pool[n % 64],
    ).join("");
  },
  (s) =>
    s.length < 10 || new Set(s).size < 6
      ? "Pendek atau berulang"
      : s.length >= 16
        ? "Panjang memadai, gunakan sandi unik"
        : "Pertimbangkan 16 karakter atau lebih",
  (s) => digest(s, 256),
  (s) => digest(s, 512),
  () => $("color").value,
  (s) => {
    if (!/^#?[\da-f]{6}$/i.test(s)) throw Error("Contoh #44B9FF");
    return (
      "rgb(" +
      s
        .match(/../g)
        ?.map((_, i) =>
          parseInt(s.replace("#", "").slice(i * 2, i * 2 + 2), 16),
        )
        .join(", ") +
      ")"
    );
  },
  (s) => {
    if (
      !/^\s*\d+\s*,\s*\d+\s*,\s*\d+\s*$/.test(s) ||
      s.split(",").some((x) => +x > 255)
    )
      throw Error("Contoh 40,123,193");
    return (
      "#" +
      s
        .split(",")
        .map((x) => (+x).toString(16).padStart(2, "0"))
        .join("")
    );
  },
  () => {
    let g =
      "linear-gradient(" +
      num("angle") +
      "deg," +
      $("color").value +
      "," +
      $("end").value +
      ")";
    $("visual").style.cssText = "height:100px;background:" + g;
    return g;
  },
  async (s) => {
    let url = await (
      await import("qrcode")
    ).default.toDataURL(s, { width: 360 });
    $("visual").innerHTML =
      '<a download="xen-qr.png" href="' +
      url +
      '"><img alt="QR" src="' +
      url +
      '"><br>Unduh PNG</a>';
    return s;
  },
  async () => {
    let f = $("image").files[0];
    if (!f || f.size > 12000000) throw Error("Pilih gambar hingga 12 MB");
    let b = await createImageBitmap(f),
      c = document.createElement("canvas"),
      k = Math.min(1, 1800 / Math.max(b.width, b.height));
    c.width = b.width * k;
    c.height = b.height * k;
    let ctx = c.getContext("2d");
    ctx.drawImage(b, 0, 0, c.width, c.height);
    b.close();
    return (
      (await import("jsqr")).default(
        ctx.getImageData(0, 0, c.width, c.height).data,
        c.width,
        c.height,
      )?.data || "QR tidak terbaca"
    );
  },
  calc,
  (s) => {
    if (!save("notes", s)) throw Error("Gagal menyimpan");
    return s;
  },
  null,
  null,
  ...["", "Data"].map((key) => () => {
    let u = units[key || $("group").value];
    return (
      +((num("amount") * u[$("from").value]) / u[$("to").value]).toPrecision(
        12,
      ) +
      " " +
      $("to").value
    );
  }),
  () => {
    let a = integer("min", -Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER),
      b = integer("max", a, Number.MAX_SAFE_INTEGER);
    if (b - a > 1e9) throw Error("Rentang maksimal 1 miliar");
    return a + Math.floor(Math.random() * (b - a + 1));
  },
];
const groups = ["Teks", "Developer", "Keamanan", "Kreatif", "Produktivitas"];
const names =
  "Uppercase|Lowercase|Word Counter|Character Counter|Text Reverser|Duplicate Line Remover|Text Sorter|JSON Formatter|JSON Validator|Base64 Encoder|Base64 Decoder|URL Encoder|URL Decoder|HTML Preview|CSS Formatter|JavaScript Formatter|UUID Generator|Timestamp Converter|Regex Tester|Password Generator|Password Strength|SHA-256|SHA-512|Color Picker|HEX to RGB|RGB to HEX|Gradient Generator|QR Generator|QR Reader|Calculator|Notes Manager|Stopwatch|Countdown Timer|Unit Converter|File Size Converter|Random Number".split(
    "|",
  );
const clocks = [{ ms: 0 }, { ms: 0 }];
let current = -1;
setInterval(
  () =>
    clocks.forEach((c, i) => {
      if (!c.start) return;
      let n = c.ms + (Date.now() - c.start) * (i ? -1 : 1);
      if (n <= 0 && i) {
        c.ms = 0;
        c.start = 0;
        toast("Waktu habis");
        if (read("sound", true)) navigator.vibrate?.(160);
      }
      if (current === 31 + i && $("out")) {
        $("out").value = (Math.max(0, n) / 1000).toFixed(2) + " s";
        if (!c.start) $("run").textContent = "Mulai";
      }
    }),
  100,
);
export function tools(index = -1) {
  current = index;
  let box = $("tools");
  if (index < 0) {
    box.innerHTML =
      '<h1>Tools Gateway</h1><input id="search" placeholder="Cari 36 tools…" aria-label="Cari tools">' +
      groups
        .map(
          (g, k) =>
            "<h3>" +
            g +
            '</h3><div class="grid">' +
            names
              .map((n, i) =>
                [7, 19, 23, 29, 36].findIndex((a) => i < a) === k
                  ? '<button class="tile" data-tool="' +
                    i +
                    '">' +
                    icon(["Type", "Code", "Shield", "Palette", "Timer"][k]) +
                    n +
                    "</button>"
                  : "",
              )
              .join("") +
            "</div>",
        )
        .join("");
    $("search").oninput = (e) => {
      box
        .querySelectorAll(".tile")
        .forEach(
          (b) =>
            (b.hidden = !b.textContent
              .toLowerCase()
              .includes(e.target.value.toLowerCase())),
        );
      box
        .querySelectorAll("h3")
        .forEach(
          (h) =>
            (h.hidden = !h.nextSibling.querySelector(":enabled:not([hidden])")),
        );
    };
    return;
  }
  let i = index,
    colors = field("color", "Warna", "color", "#287bc1"),
    clock = clocks[i - 31],
    extra =
      {
        18:
          field("pattern", "Pola", "text", "\\w+") +
          field("flags", "Flags", "text", "g"),
        19: field("size", "Panjang", "number", 20),
        23: colors,
        26:
          colors +
          field("end", "Akhir", "color", "#44b9ff") +
          field("angle", "Derajat", "number", 135),
        28: field("image", "Gambar QR", "file"),
        32: field("seconds", "Detik", "number", 60),
        33: pick("group", Object.keys(units).slice(0, 3)),
        35:
          field("min", "Minimum", "number", 1) +
          field("max", "Maksimum", "number", 100),
      }[i] || "";
  if (i === 33 || i === 34)
    extra += field("amount", "Nilai", "number", 1) + '<div id="units"></div>';
  let hint =
    {
      17: "Unix detik / ms atau tanggal ISO",
      24: "#44B9FF",
      25: "40,123,193",
      29: "(12 + 4) * 3 / 2",
      13: "HTML & CSS tanpa skrip",
    }[i] || "Masukkan teks";
  box.innerHTML =
    '<button data-tool="-1">← Tools</button><h2>' +
    names[i] +
    '</h2><div class="card">' +
    extra +
    ([16, 19, 23, 26, 28, 31, 32, 33, 34, 35].includes(i)
      ? ""
      : i === 20
        ? field("input", "Uji lokal • gunakan contoh", "password")
        : '<textarea id="input" aria-label="Input" maxlength="250000" placeholder="' +
          hint +
          '"></textarea>') +
    '<div class="row"><button class="primary" id="run">' +
    (clock
      ? clock.start
        ? "Jeda"
        : "Mulai"
      : i === 30
        ? "Simpan"
        : "Proses") +
    '</button><button id="reset">Reset</button></div><div id="visual"></div><textarea aria-label="Hasil" readonly id="out" placeholder="Hasil"></textarea><button id="copy">Salin hasil</button></div>';
  if (i === 30) $("input").value = read("notes", "");
  if ($("units")) {
    let refresh = () => {
      let keys = Object.keys(units[$("group")?.value || "Data"]);
      $("units").innerHTML = pick("from", keys) + " ke " + pick("to", keys);
      $("to").selectedIndex = 1;
    };
    refresh();
    if ($("group")) $("group").onchange = refresh;
  }
  $("copy").onclick = () => copy($("out").value);
  $("reset").onclick = () => {
    if (clock) {
      clock.ms = clock.start = 0;
    }
    tools(i);
    if (i === 30) $("input").value = "";
  };
  let out = $("out"),
    btn = $("run");
  if (clock) out.value = (clock.ms / 1000).toFixed(2) + " s";
  btn.onclick = async () => {
    try {
      if (clock) {
        if (clock.start) {
          clock.ms = Math.max(
            0,
            clock.ms + (Date.now() - clock.start) * (i === 31 ? 1 : -1),
          );
          clock.start = 0;
          btn.textContent = "Lanjut";
          out.value = (clock.ms / 1000).toFixed(2) + " s";
        } else {
          if (i === 32 && !clock.ms)
            clock.ms = integer("seconds", 1, 86400) * 1000;
          clock.start = Date.now();
          btn.textContent = "Jeda";
        }
        return;
      }
      let s = $("input")?.value;
      if (s === "" && i !== 30) throw Error("Masukkan data terlebih dahulu");
      btn.disabled = true;
      out.value = "Memproses…";
      $("visual").replaceChildren();
      out.value = await transform[i](s);
      if (i === 30) toast("Catatan disimpan");
    } catch (e) {
      out.value = "Gagal • " + e.message;
    } finally {
      btn.disabled = false;
    }
  };
}
