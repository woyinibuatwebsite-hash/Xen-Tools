export default async function handler(req, res) {
  try {
    const r = await fetch("https://www.antaranews.com/rss/tekno.xml", {
      signal: AbortSignal.timeout(7500),
    });
    let xml = await r.text();
    if (!r.ok || !xml.includes("<item")) throw Error();
    res.setHeader(
      "Cache-Control",
      "public,s-maxage=600,stale-while-revalidate=3600",
    );
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    return res.send(xml);
  } catch {
    return res.status(503).end();
  }
}
