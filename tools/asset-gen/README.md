# 画像を作ったときのスクリプト（参考）

`*_scene.js` は three.js で立体を組むページ、`*_shot.js` はそれを Playwright で撮って PNG に書き出すスクリプト、`pack_*.py` は撮った画像を切り抜いて webp のスプライトにまとめ、当時の1ファイル版に埋め込むスクリプト。

- mic … 相棒（4ジャンル×10形態×3層：繊毛・体・目）→ `src/assets/img/mic-atlas.webp`
- enemy … 討伐の敵 → `enemies.webp`
- frame10 … レア度ごとの枠と紋章 → `src/assets/frames/`
- furn / viv / desk / assets / gear … 水槽の家具・飾り、器官のアイコンなど

パスや入力画像は当時の作業環境のままなので、このままでは動かない。作り直すときは、出力先を `src/assets/` に向け、CSS の `background-size` と位置の計算（`src/css/*.css`、`app.js` の該当関数）が画像の並びと合うか確かめる。
