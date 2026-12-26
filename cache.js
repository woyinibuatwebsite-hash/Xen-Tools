import fs from "node:fs";
import { createHash } from "node:crypto";
let files = fs
  .readdirSync("dist", { recursive: true })
  .filter((f) => fs.statSync("dist/" + f).isFile() && f !== "sw.js");
let hash = createHash("sha256");
hash.update(fs.readFileSync("worker.js"));
for (let f of files) hash.update(fs.readFileSync("dist/" + f));
fs.writeFileSync(
  "dist/sw.js",
  'const key="xen10-' +
    hash.digest("hex").slice(0, 12) +
    '",files=' +
    JSON.stringify(files.map((f) => "/" + f)) +
    ";\n" +
    fs.readFileSync("worker.js", "utf8"),
);
