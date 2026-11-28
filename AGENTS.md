# 育てるタスク帳 — Antigravity への引き継ぎ

このファイルは Google Antigravity が毎回読むルール。くわしい説明（コマンド・ファイル・app.js の仕組み・主な数値）は **CLAUDE.md** にある。作業を始める前に、必ず CLAUDE.md を読むこと。

## 守ること

- 頼まれたこと以外の仕様は勝手に変えない。自分の判断で変えた所は、終わったときにはっきり書く。
- 変えたら実行して確かめる：`npm test`。画面に関わるなら `npm run shots` で tests/out/ の画像を見る。確かめていないことは「未確認」と書く。
- 説明は平易な日本語で短く。
- Gemini の API キーは利用者が設定画面で入れ、その端末の localStorage にだけ保存する。コード・リポジトリ・ログにキーを書かない。
- フォント NCL Neovibes（src/assets/fonts/ncl-neovibes.otf）は個人利用のみ無料。公開リポジトリと公開サイトに入れない。
- git の commit と push は、持ち主に頼まれたときだけ。

## いまの状態（2026-11-28 時点）

- 相棒31形態と討伐の敵4体を3Dモデルにした（main の ef585b5・cbc3bcd）。GitHub には push していないので、公開サイト（GitHub Pages）は古いまま。
- 3Dの仕組み：app.js の末尾の `Pal3D`（WebGL）。動き方は `PAL_MOTION`、敵の35種の見た目の割り当ては `EN_MODEL`。
- 3Dモデルの作り直し：Blender 5.2 で `tools/pal3d.py`（設定は `tools/pal3d.json`）→ `npm run pal-stills`。元のモデル `art/models/` は git に入っていない（約280MB）。無いときは素材の zip「3dモデル　素材.zip」を展開し、`--src <展開したフォルダ>` を付けて実行する。
- 確認用の起動：`npm run build` のあと `npm run serve`（http://localhost:8000。テスト版は /lv8000.html と /max.html）。

## アプリの中の Gemini

- `aiSteps()`：タスクを2〜5個の中間目標に分け、見積もり時間・タグ・経験値をつける。
- `aiEvolve()`：進化のとき、作業記録から働き方の特徴を読み取り、明日からの助言を出す。
- 呼び出しは `gemini()` の1か所だけ（キーは `x-goog-api-key` ヘッダー）。モデル名は設定画面で変えられる（既定は `gemini-3.8-flash`）。
- 討伐の敵は AI を使わず `genEnemy()` で作る。

## Google AI Studio（Build）で作業するとき

- このアプリは素の HTML / CSS / JavaScript。React などに作り直さない。ソースは `src/`、`dist/` と `build/` は `npm run build` で作る出力（git に入っていない）。
- 画面の入口は `src/index.html`（CSS と `js/app.js` を読み込むだけ）。プレビューで動かすためにファイルの場所や構成を変える必要があるときは、変える前に持ち主に聞く。
- Gemini のキー：利用者が設定画面で入れたキーを、ブラウザから直接 Gemini API に送る作り（`x-goog-api-key`）。AI Studio が用意するサーバー側の `GEMINI_API_KEY` に切り替えると、公開したときに全員の利用が持ち主のキーで払われる。切り替えるかは持ち主が決める。
- 3Dモデル（`src/assets/pals3d/*.glb`）と静止画（`src/assets/pals/*.webp`）は Blender とスクリプトで作るもの。手で書き換えない。
- AI Studio での変更は GitHub に push される。大きな変更の前には、何を変えるかを先に説明する。

## 締め切り前にやること（Google AI Challenge）

締め切りは 2026年11月30日（月）23:59（日本時間）。締め切り後は直せない。条件は、Google の AI を主要な制作手段として使うこと（他社の AI との併用は可）。審査はアイデア（独創性・暮らしへの貢献・AI の使い方・広がり）で、完成度は見ない。

1. 設定画面に本物のキーを入れ、`aiSteps` と `aiEvolve` が動くか確かめる。「モデルが見つかりません」と出たら、設定のモデル名を今使えるものに変える。
2. 90秒以内の動画をつくる。AI を使っている場面（画面録画）は必須。アプリの Gemini の機能と、Antigravity で作業している画面を入れる。YouTube に限定公開で上げる。
3. 任意：成果物の URL（Google AI Studio の共有リンク、GitHub など）。1ファイル版は `build/single/taskarium.html`（`npm run build` で作られる）。
4. 公式の応募フォーム（https://googlejp25.withgoogle.com/awards-form/）から送る。
