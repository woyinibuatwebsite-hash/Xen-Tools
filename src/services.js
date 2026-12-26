import { $, esc, icon, link } from "./ui";
import "./services.css";
import { assistant, studio } from "./assistant";
import { botCenter } from "./bot";

export async function configuration() {
  const r = await fetch("/api/service", {
    cache: "no-store",
    signal: AbortSignal.timeout(6000),
  });
  if (!r.ok) throw Error("Gagal memeriksa server.");
  const data = await r.json();
  if (typeof data.ai !== "boolean" || typeof data.bot !== "boolean")
    throw Error("Konfigurasi tidak valid.");
  return data;
}
export async function request(mode, key, messages, signal) {
  const r = await fetch("/api/service", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Xen-Access": key },
    body: JSON.stringify({ mode, messages }),
    signal: signal || AbortSignal.timeout(30000),
  });
  if (!r.headers.get("content-type")?.includes("json"))
    throw Error("Server belum tersedia.");
  const data = await r.json();
  if (!r.ok) throw Error(data.error || "Coba lagi nanti.");
  return data;
}

let feed,
  updated = 0,
  fetching;
async function loadNews() {
  const r = await fetch("/api/news", { signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw Error();
  const xml = new DOMParser().parseFromString(
    await r.text(),
    "application/xml",
  );
  const list = [];
  for (const item of xml.querySelectorAll("item")) {
    const href = item.querySelector("link")?.textContent.trim();
    const title = item.querySelector("title")?.textContent.trim();
    const date = new Date(item.querySelector("pubDate")?.textContent);
    const img =
      item.getElementsByTagNameNS("*", "content")[0]?.getAttribute("url") || "";
    if (!title || !/^https:\/\/(www\.)?antaranews\.com\//.test(href)) continue;
    list.push({
      title,
      href,
      date: isNaN(date)
        ? ""
        : date.toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
      cover: /^https:\/\/img\.antaranews\.com\//.test(img) ? img : "",
    });
  }
  if (!list.length) throw Error();
  feed = list;
  updated = Date.now();
  return list;
}
async function news(id, force = false) {
  const el = $(id);
  el.innerHTML = '<div class="card skeleton">Memuat ANTARA Teknologi…</div>';
  try {
    const list =
      !force && feed && Date.now() - updated < 600000
        ? feed
        : await (fetching ??= loadNews().finally(() => (fetching = null)));
    if (!el.isConnected) return;
    el.innerHTML = list
      .slice(0, id === "feed" ? 4 : 20)
      .map(
        ({ title, href, date, cover }) =>
          `<a class="card headline" rel="noopener noreferrer" href="${esc(href)}" target="_blank"><span class="storyphoto">${cover ? `<img loading="lazy" referrerpolicy="no-referrer" src="${esc(cover)}" alt="">` : ""}</span><span class="newsCopy"><b>${esc(title)}</b><small>${icon("Clock")} ANTARA · ${esc(date)}${icon("ArrowUpRight")}</small></span></a>`,
      )
      .join("");
    el.querySelectorAll("img").forEach((image) => {
      image.onerror = () => image.remove();
      if (image.complete && !image.naturalWidth) image.remove();
    });
  } catch {
    if (!el.isConnected) return;
    el.innerHTML =
      '<div class="card"><p>Berita belum tersedia.</p><div class="row">' +
      link("https://www.antaranews.com/tekno", "ANTARA") +
      "<button>Coba lagi</button></div></div>";
    el.querySelector("button").onclick = () => news(id, true);
  }
}
export function services(id) {
  if (id === "feed") return news(id);
  if (id === "news") {
    $(id).innerHTML =
      '<div class="player-title"><h1>BERITA TERKINI</h1><button id="refreshNews" aria-label="Muat ulang berita">' +
      icon("RefreshCw") +
      '</button></div><div id="rss"></div>';
    $("refreshNews").onclick = () => news("rss", true);
    return news("rss");
  }
  if ($(id).childElementCount) return;
  if (id === "ai") studio();
  if (id === "chat") assistant(configuration, request);
  if (id === "bot") botCenter(configuration, request);
}
