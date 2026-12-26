// Migrate the previous cache-first release once. Preserve any open editor.
async function legacyKeys() {
  const old = [];
  for (const name of await caches.keys()) {
    if (
      name.startsWith("xen10-") &&
      name !== key &&
      (await (await caches.open(name)).match("/x.svg"))
    )
      old.push(name);
  }
  return old;
}
self.oninstall = (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(key);
      await cache.addAll(
        files.map((path) => new Request(path, { cache: "reload" })),
      );
      if ((await legacyKeys()).length) await self.skipWaiting();
    })(),
  );
self.onactivate = (e) =>
  e.waitUntil(
    (async () => {
      const migrate = (await legacyKeys()).length > 0;
      const windows = migrate ? await clients.matchAll({ type: "window" }) : [];
      for (const k of await caches.keys())
        if (k.startsWith("xen10-") && k !== key) await caches.delete(k);
      await clients.claim();
      for (const client of windows) {
        const url = new URL(client.url);
        if (!url.hash && url.pathname === "/")
          client.navigate(client.url).catch(() => {});
      }
    })(),
  );
self.onmessage = (e) => {
  if (e.data === "recache")
    e.waitUntil(
      caches
        .open(key)
        .then((c) =>
          c.addAll(files.map((f) => new Request(f, { cache: "reload" }))),
        ),
    );
  if (e.data === "update") e.waitUntil(self.skipWaiting());
};
self.onfetch = (e) => {
  const u = new URL(e.request.url);
  if (
    u.origin !== location.origin ||
    e.request.method !== "GET" ||
    u.pathname.startsWith("/api/")
  )
    return;
  const path = e.request.mode === "navigate" ? "/index.html" : u.pathname;
  if (!files.includes(path)) return;
  e.respondWith(
    (async () => {
      const c = await caches.open(key);
      const hit = await c.match(path);
      const file = hit || (await fetch(path));
      if (!hit && file.ok) await c.put(path, file.clone());
      const range = e.request.headers.get("Range");
      if (!range || !file.ok || !/\.(mp3|mp4)$/.test(path)) return file;
      const m = /^bytes=(\d*)-(\d*)$/i.exec(range);
      if (!m || !(m[1] || m[2])) return file;
      const data = await file.blob();
      const start = m[1] ? Number(m[1]) : Math.max(0, data.size - Number(m[2]));
      const end =
        m[1] && m[2] ? Math.min(Number(m[2]), data.size - 1) : data.size - 1;
      if (start > end)
        return new Response(null, {
          status: 416,
          headers: { "Content-Range": "bytes */" + data.size },
        });
      return new Response(data.slice(start, end + 1, data.type), {
        status: 206,
        headers: {
          "Accept-Ranges": "bytes",
          "Content-Type": data.type,
          "Content-Length": String(end - start + 1),
          "Content-Range": "bytes " + start + "-" + end + "/" + data.size,
        },
      });
    })(),
  );
};
