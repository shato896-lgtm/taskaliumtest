#!/usr/bin/env node
// dist/ を手元で開くための簡易サーバー。node tools/serve.js [ポート]
const http = require("http"), fs = require("fs"), path = require("path");
const DIST = path.join(__dirname, "../dist"), PORT = +(process.argv[2] || 8000);
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".webp": "image/webp",
  ".png": "image/png", ".otf": "font/otf", ".webmanifest": "application/manifest+json" };
if (!fs.existsSync(DIST)) { console.log("先に npm run build"); process.exit(1); }
http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end("not found"); }
  r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream", "cache-control": "no-cache" });
  fs.createReadStream(f).pipe(r);
}).listen(PORT, () => console.log(`http://localhost:${PORT}/  （テスト版: /lv8000.html  /max.html）`));
