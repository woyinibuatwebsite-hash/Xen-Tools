self.oninstall = (e) =>
  e.waitUntil(caches.open(key).then((c) => c.addAll(files)));
self.onactivate = (e) =>
  e.waitUntil(
    (async () => {
      for (let k of await caches.keys())
        if (k.startsWith("xen10-") && k !== key) await caches.delete(k);
      await clients.claim();
    })(),
  );
self.onmessage = (e) => {
  if (e.data === "recache")
    e.waitUntil(caches.open(key).then((c) => c.addAll(files)));
  if (e.data === "update") self.skipWaiting();
};
self.onfetch = (e) => {
  let u = new URL(e.request.url);
  if (
    u.origin !== location.origin ||
    e.request.method !== "GET" ||
    u.pathname.startsWith("/api/")
  )
    return;
  let path = e.request.mode === "navigate" ? "/index.html" : u.pathname;
  if (files.includes(path))
    e.respondWith(
      (async () => {
        let c = await caches.open(key);
        let r = await c.match(path);
        if (r) return r;
        let fresh = await fetch(path);
        if (fresh.ok) await c.put(path, fresh.clone());
        return fresh;
      })(),
    );
};
