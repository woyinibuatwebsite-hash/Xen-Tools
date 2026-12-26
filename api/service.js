export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const { GROQ_API_KEY, TELEGRAM_BOT_TOKEN, XEN_ACCESS_KEY, XEN_MODEL } =
    process.env;
  let ready = {
    ai: !!(GROQ_API_KEY && XEN_ACCESS_KEY),
    bot: !!(TELEGRAM_BOT_TOKEN && XEN_ACCESS_KEY),
  };
  if (req.method === "GET") return res.json(ready);
  if (
    req.method !== "POST" ||
    !XEN_ACCESS_KEY ||
    req.headers["x-xen-access"] !== XEN_ACCESS_KEY
  )
    return res.status(403).json({ error: "Akses ditolak" });
  try {
    const { mode, messages } = req.body || {};
    if (mode === "bot" && ready.bot) {
      let data = await (
        await fetch(
          "https://api.telegram.org/bot" + TELEGRAM_BOT_TOKEN + "/getMe",
          { signal: AbortSignal.timeout(6000) },
        )
      ).json();
      if (data.ok) return res.json({ name: data.result.username });
    }
    if (
      mode === "ai" &&
      ready.ai &&
      Array.isArray(messages) &&
      messages.length <= 12 &&
      messages.every(
        (m) =>
          ["assistant", "user"].includes(m.role) &&
          typeof m.content === "string" &&
          m.content.length <= 6000,
      )
    ) {
      let r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + GROQ_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: XEN_MODEL || "llama-3.3-70b-versatile",
          messages,
          max_tokens: 900,
        }),
        signal: AbortSignal.timeout(24000),
      });
      if (r.ok)
        return res.json({
          answer: (await r.json()).choices[0].message.content,
        });
    }
  } catch {}
  return res
    .status(502)
    .json({
      error: "Layanan belum tersedia. Periksa konfigurasi atau coba lagi.",
    });
}
