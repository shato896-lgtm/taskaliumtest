#!/usr/bin/env node
// src/ から次の3つを作る（依存なし。node tools/build.js）
//   dist/            GitHub Pages に置くサイト（複数ファイル・PWA）
//   build/single/    1ファイル版（テスト、Google AI Studio への添付、共有用）
//   build/artifact/  claude.ai の公開ページ用（<html>なしの断片）
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const ROOT = path.join(__dirname, ".."), SRC = path.join(ROOT, "src");
const DIST = path.join(ROOT, "dist"), SINGLE = path.join(ROOT, "build/single"), ART = path.join(ROOT, "build/artifact");
const BUILDS = [ // [BUILD, サイトのファイル名, 1ファイル版の名前, タイトルの後ろ]
  ["fresh", "index.html", "taskarium.html", ""],
  ["lv8000", "lv8000.html", "taskarium_lv8000.html", " 1年弱"],
  ["max", "max.html", "taskarium_max.html", " 8年"],
];
const MIME = { ".webp": "image/webp", ".png": "image/png", ".otf": "font/otf", ".woff2": "font/woff2" };
const read = f => fs.readFileSync(path.join(SRC, f), "utf8");
const rm = d => fs.rmSync(d, { recursive: true, force: true });
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);

let html = read("index.html");
const hasFont = fs.existsSync(path.join(SRC, "assets/fonts/ncl-neovibes.otf"));
if (!hasFont) html = html.replace(/^.*data-optional.*\n/m, ""); // 個人利用限定のフォントは公開リポジトリに入れない（無ければ代わりの書体）

const variant = (h, build, suffix) => h
  .replace("<title>育てるタスク帳</title>", `<title>育てるタスク帳${suffix}</title>`)
  .replace('<script src="js/app.js"></script>', (build === "fresh" ? "" : `<script>window.TASK_BUILD="${build}"</script>\n`) + '<script src="js/app.js"></script>');

// 1. サイト
rm(DIST);
const skip = new Set(["index.html", "sw.js"]);
for (const f of walk(SRC)) {
  const rel = path.relative(SRC, f).split(path.sep).join("/");
  if (skip.has(rel) || (!hasFont && (rel.startsWith("assets/fonts/") || rel === "css/04-font.css"))) continue;
  fs.mkdirSync(path.dirname(path.join(DIST, rel)), { recursive: true });
  fs.copyFileSync(f, path.join(DIST, rel));
}
for (const [b, file, , suf] of BUILDS) fs.writeFileSync(path.join(DIST, file), variant(html, b, suf));
const hash = crypto.createHash("sha1");
for (const f of walk(DIST).sort()) hash.update(path.relative(DIST, f)).update(fs.readFileSync(f));
const core = ["./", ...BUILDS.map(b => b[1]), "manifest.webmanifest", "js/app.js", "js/pwa.js", "icons/icon-192.png",
  ...walk(path.join(DIST, "css")).map(f => "css/" + path.basename(f)).sort()];
fs.writeFileSync(path.join(DIST, "sw.js"), read("sw.js").replace("__VERSION__", hash.digest("hex").slice(0, 10)).replace("__CORE__", JSON.stringify(core)));
fs.writeFileSync(path.join(DIST, ".nojekyll"), "");

// 2. 1ファイル版：CSS・JS・画像を埋め込む。サイト専用の行（PWA）は外す
const inlineCss = rel => read(rel).replace(/url\((\.\.\/assets\/[^)]+)\)/g, (m, u) => {
  const f = path.join(SRC, "css", u);
  return `url(data:${MIME[path.extname(f)]};base64,${fs.readFileSync(f).toString("base64")})`;
});
// 相棒の3Dモデル（assets/pals3d/*.glb）は、1ファイル版では app.js の後ろに実行しないデータとして置く
// （JS として読ませると起動が遅くなるため。サイト版は見えたときに取りに行く）
const P3D = path.join(SRC, "assets/pals3d");
const palGlb = () => (fs.existsSync(P3D) ? fs.readdirSync(P3D) : []).filter(f => f.endsWith(".glb")).sort()
  .map(f => `<script type="application/octet-stream" data-glb="${path.basename(f, ".glb")}">${fs.readFileSync(path.join(P3D, f)).toString("base64")}</script>\n`).join("");
const inlineAll = h => h.replace(/^.*data-site-only.*\n/gm, "")
  .replace(/<link rel="stylesheet" href="(css\/[^"]+)"[^>]*>/g, (m, rel) => `<style>${inlineCss(rel).trim()}</style>`)
  .replace(/<script src="js\/app\.js"><\/script>\r?\n/, () => `<script>${read("js/app.js").trim()}</script>\n${palGlb()}`);
rm(SINGLE); rm(ART); fs.mkdirSync(SINGLE, { recursive: true }); fs.mkdirSync(ART, { recursive: true });
for (const [b, file, single, suf] of BUILDS) {
  const doc = inlineAll(variant(html, b, suf));
  fs.writeFileSync(path.join(SINGLE, single), doc);
  // 3. claude.ai 用の断片：<head> の中身（文字コード・画面幅を除く）と <body> の中身
  const head = doc.slice(doc.indexOf("<head>") + 6, doc.indexOf("</head>")).replace(/^<meta (charset|name="viewport").*\n/gm, "");
  const body = doc.slice(doc.indexOf("<body>") + 6, doc.indexOf("</body>"));
  fs.writeFileSync(path.join(ART, file), head.trim() + "\n" + body.trim() + "\n");
}
const mb = f => (fs.statSync(f).size / 1048576).toFixed(1) + "MB";
console.log(`dist/ ${walk(DIST).length} files` + (hasFont ? "" : "（フォントなし）"));
for (const [, file, single] of BUILDS) console.log(`build/single/${single} ${mb(path.join(SINGLE, single))}  build/artifact/${file}`);
