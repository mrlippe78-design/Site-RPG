"use strict";
const { createServer } = require("node:http");
const { statSync, createReadStream } = require("node:fs");
const { resolve, relative, extname, sep } = require("node:path");
const root = resolve(__dirname, "..");
const media = {
  ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8",
  ".css":"text/css; charset=utf-8", ".svg":"image/svg+xml", ".webp":"image/webp",
  ".png":"image/png", ".jpg":"image/jpeg", ".jpeg":"image/jpeg",
  ".avif":"image/avif", ".woff2":"font/woff2", ".json":"application/json",
  ".webmanifest":"application/manifest+json"
};
const host = "127.0.0.1";
const port = Number(process.env.PORT || 41733);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error("PORT inválida");
const origin = "http://" + host + ":" + port;
const server = createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") return res.writeHead(405).end();
  let url, file, type;
  try {
    url = new URL(req.url, origin);
    if (url.origin !== origin) throw new Error();
    if (url.pathname === "/" || url.pathname === "/index.html") {
      if (url.searchParams.get("preview") !== "offline") {
        return res.writeHead(307, {Location:"/?preview=offline"}).end();
      }
    }
    file = resolve(root, "." + decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname));
    const rel = relative(root, file);
    if (!rel || rel === ".." || rel.startsWith(".." + sep) ||
        rel.split(sep).some(part => part.startsWith(".")) ||
        /^(tools|tests)([\\/]|$)/i.test(rel) || !statSync(file).isFile()) throw new Error();
    type = media[extname(file).toLowerCase()];
    if (!type) throw new Error();
  } catch {
    return res.writeHead(404).end();
  }
  res.writeHead(200, {
    "Content-Type": type,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "connect-src 'self'; media-src 'none'; form-action 'none'; frame-ancestors 'none'; base-uri 'self'"
  });
  if (req.method === "HEAD") return res.end();
  createReadStream(file).on("error", () => res.destroy()).pipe(res);
});
server.on("error", err => {
  console.error("Não foi possível iniciar a prévia:", err.message);
  process.exitCode = 1;
});
server.listen(port, host, () => {
  console.log("Prévia local (sem Firebase de produção): " + origin + "/?preview=offline");
});
