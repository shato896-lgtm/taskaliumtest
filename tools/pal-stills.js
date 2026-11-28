#!/usr/bin/env node
// 相棒と敵の静止画（src/assets/pals/<形態>.webp）を、アプリと同じ3D表示（app.js の Pal3D）から作る
// 使い方：npm run build のあと node tools/pal-stills.js [出力先フォルダ]。作ったらもう一度 npm run build
// 静止画が出るのは、動きを減らす設定・WebGL が使えない端末・影絵・40px未満・3Dを読み込むまでの間
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const ROOT = path.join(__dirname, ".."), OUT = path.resolve(process.argv[2] || path.join(ROOT, "src/assets/pals"));
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto("file:///" + path.join(ROOT, "build/single/taskarium.html").replace(/\\/g, "/"));
  const ids = await p.evaluate(() => Object.keys(PAL_MOTION)); // 相棒31形態と敵4体
  fs.mkdirSync(OUT, { recursive: true });
  for (const k of ids) {
    const url = await p.evaluate(k => __palStill(k, 320), k);
    fs.writeFileSync(path.join(OUT, k + ".webp"), Buffer.from(url.slice(url.indexOf(",") + 1), "base64"));
  }
  console.log(`${ids.length} 枚 → ${path.relative(ROOT, OUT) || OUT}`);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
