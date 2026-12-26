import { test } from "node:test";
import assert from "node:assert/strict";
import handler from "../api/service.js";
import news from "../api/news.js";
function response() {
  return {
    code: 200,
    setHeader() {},
    status(n) {
      this.code = n;
      return this;
    },
    json(o) {
      this.data = o;
    },
    send(s) {
      this.data = s;
    },
    end() {},
  };
}
test("configuration exposes only booleans", async () => {
  let r = response();
  await handler({ method: "GET" }, r);
  assert.deepEqual(Object.keys(r.data), ["ai", "bot"]);
  assert.equal(typeof r.data.ai, "boolean");
});
test("no access key", async () => {
  let r = response();
  await handler({ method: "POST", headers: {} }, r);
  assert.equal(r.code, 403);
});
test("mocked service adapters", async (t) => {
  process.env.XEN_ACCESS_KEY = "test";
  process.env.GROQ_API_KEY = "test";
  process.env.TELEGRAM_BOT_TOKEN = "test";
  t.mock.method(global, "fetch", async (url) =>
    Response.json(
      url.includes("telegram")
        ? { ok: true, result: { username: "x" } }
        : { choices: [{ message: { content: "ok" } }] },
    ),
  );
  for (let mode of ["ai", "bot"]) {
    let r = response();
    await handler(
      {
        method: "POST",
        headers: { "x-xen-access": "test" },
        body: { mode, messages: [{ role: "user", content: "Hi" }] },
      },
      r,
    );
    assert.equal(r.data.answer || r.data.name, mode === "ai" ? "ok" : "x");
  }
});
test("news fails closed when upstream is unavailable", async (t) => {
  t.mock.method(global, "fetch", async () => {
    throw Error();
  });
  let r = response();
  await news({}, r);
  assert.equal(r.code, 503);
});
