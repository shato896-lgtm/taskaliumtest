# 育てるタスク帳（たすかりうむ / TASKARIUM）

Google AI Challenge 応募用の Web アプリ。タスク・予定・習慣・集中タイマーをこなすと、相棒（小さな水の生き物）が育ち、水槽が豪華になる。討伐・器官（装備）・ガチャがある放置ゲーム寄りのタスク管理。

- 素の HTML / CSS / JavaScript（フレームワークなし・ビルド依存なし）。保存は端末の localStorage だけ。
- AI は Gemini API（タスクを中間目標に分ける `aiSteps`、進化のときの記録の読み取りと助言 `aiEvolve`。討伐の敵は AI を使わず `genEnemy` で作る）。**API キーは利用者が設定画面で入れ、その端末の localStorage にだけ保存する。コード・リポジトリ・ログにキーを書かない。** キーは `x-goog-api-key` ヘッダーでだけ送る。
- 画面の文言は日本語。平易な言葉で、短く。

## コマンド

```
npm install                    # 初回だけ（テスト用の Playwright）
npx playwright install chromium  # 初回だけ
npm run build      # src/ → dist/（サイト）と build/（1ファイル版）
npm run serve      # dist/ を http://localhost:8000 で開く
npm test           # build → 通しテスト(tests/e2e.js) → サイト版の確認(tests/site.js)
npm run test:scan  # 全画面・全ボタンを押して表示の異常を探す（数分）
npm run test:audit # 全ボタンが反応するか
npm run test:fuzz  # ランダム操作で状態の矛盾を探す
npm run shots      # 主な9画面のスクリーンショット → tests/out/
npm run pal-stills # 相棒の静止画を3Dモデルから作り直す（build → tools/pal-stills.js → build）
```

相棒の3Dモデルを作り直すとき（Blender 5.2。元のモデルは art/models/、向きなどは tools/pal3d.json）:

```
"C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -P tools/pal3d.py -- [形態ID ...]
npm run pal-stills
```

テスト版は `build/single/taskarium_lv8000.html`（約1年使った状態）と `taskarium_max.html`（8年・数値の上限確認）。`npm run test:scan -- build/single/taskarium_max.html` のように渡す。

## ファイル

```
AGENTS.md              Google Antigravity 向けの引き継ぎ（毎回読まれる。くわしくはこのファイルを読むよう書いてある）
src/index.html         画面の骨組み。CSS と JS を読み込むだけ
src/js/app.js          アプリ本体（約2000行。1行が長いので grep と行番号指定で読む）
src/js/pwa.js          オフライン用の登録（https のときだけ）
src/sw.js              オフライン用。__VERSION__ と __CORE__ は build が埋める
src/css/01-app.css     画面全体の見た目（テーマ色は :root と :root[data-genre=…]）
src/css/05-ui.css      後から足した画面の調整
src/css/02-pals.css    相棒の静止画（1形態1枚。3Dが出せないときと影絵用。tools/pal-stills.js が作る）
src/css/03,06,07,08    画像を使う部分（アイコン・枠・家具・敵の静止画）
src/css/04-font.css    見出し用フォント（下の注意）
src/assets/            画像（webp）。pals/ は相棒と敵の静止画、pals3d/ は相棒と敵（en_）の3Dモデル（.glb）、frames/ はレア度ごとの枠と紋章
art/models/            相棒の3Dモデルの元（1体約8MB。git に入れない。無ければ pal3d.py --src 素材フォルダ で写す）
art/pals/              以前の相棒のイラスト（今は使っていない）
tools/pal3d.py         3Dモデルを軽くして向きをそろえる（Blender で実行）。設定は tools/pal3d.json
tools/pal-stills.js    相棒の静止画をアプリと同じ3D表示から作る
tools/build.js         ビルド（依存なし）
tools/serve.js         確認用の簡易サーバー
tools/asset-gen/       画像を作ったときのスクリプト（参考。パスが当時の作業環境のままなので、そのままでは動かない）
tests/                 Playwright のテスト。結果の画像は tests/out/
```

出力（どちらも git に入れない）:
- `dist/` … GitHub Pages に置くサイト。`index.html`（通常版）、`lv8000.html`・`max.html`（テスト版）
- `build/single/` … 全部入りの1ファイル版（3Dモデルは app.js の後ろに実行しないデータ `script[data-glb]` として埋め込む。約15MB）。Google AI Studio への添付、共有、テストに使う
- `build/artifact/` … claude.ai の公開ページ用（`<html>` なしの断片）

## アプリの仕組み（app.js）

- 状態は全部 `S`（起動時に `migrate(read(KEY))` で読み、`save()` で保存。古い保存データの補正は `migrate()`。保存は 350ms まとめて書く。ページを離れるときは書き残しがあるときだけ即保存）。保存キーは `KEY`（通常版 `sodateru-v1`、テスト版は `sodateru-lv8000` など別）。
- 描画は `render()` が今のタブ `tab` の `vToday / vPal / vCal / vHabits / vFocus / vSettings` を呼んで `#main` を書き換える。画面の移動は `go(tab)`。
- クリックは全体で1つの委譲。ボタンは `data-act="名前"` → `acts` の関数、ほかに `data-○○` 属性ごとの分岐（`c(sel)` で判定）。
- 相棒の画面は `palTab`（care 育成 / battle 討伐 / equip 器官 / room 水槽 / shop ショップ）。器官は `eqMode`、水槽は `rTab`、討伐の選択は `dgnSel`。
- ダイアログは `modal(html)` / `closeModal()`、通知は `toast()`。
- `BUILD`（fresh / lv8000 / max）はページの `window.TASK_BUILD` で切り替わる。テスト版の初期値は `seedVeteran()`、作り直すときは `SEED_V` を上げる。
- 初回の使い方案内は `tourSteps()` / `startTour()`（自動操作のブラウザでは自動で出ない）。

主な数値（変えるときは理由を残す）:
- レベル：次のレベルまで `XP_B * XP_R^(lv-1)`（XP_B=10, XP_R=1.002）。放置は1時間 `IDLE_XP_H`。
- 相棒：最初は1種類（プランクトン）。`PALS` に31形態と進化のつながり（`nx`）。進化先は候補からランダム（`pickPal`）。第2形態で4系統（カメ・クリオネ・貝→タコイカ・小魚）、小魚は第3形態で5種、タコイカの子は第4でオウムガイかイカ、オウムガイは第5でメンダコか大イカ。名前は仮。
- 形態：5段階。`STAGE_LV`（Lv1・30・150・500・1200）で進化（最初だけ記録5日も必要）。進化のとき AI は記録の読み取りと助言だけ出す。数値の伸びと水槽の広さは旧8段階の値に合わせてある（`STG_EQ`：第5形態＝旧第8形態）。
- 能力の傾向：系統ごとに `t`（hard 守り / atk 攻撃 / fast 素早さ）。倍率は `PAL_T`。
- 相棒の見た目：`Pal3D`（app.js の末尾）が、形態ごとの3Dモデル（約5000ポリゴン・色の画像1枚）を WebGL で描き、各相棒の中の canvas に写す。動きは骨を使わず頂点を波で動かす。動き方と見る角度は形態ごとに `PAL_MOTION`（A 尾を左右・V 体を上下・F 横のひれ・X 耳や腕・T 触手・B ふくらみ・S 速さ・Y と Pt 角度）、全体の強さは `AMP`。出てきたときの動き：喜ぶ・進化で1回転、攻撃で速く泳ぐ、受けると赤く光る。討伐では右（敵のほう）を向く。討伐の敵も同じ仕組みで4体（en_ghost・en_alien・en_arms・en_slime）。敵の35種の見た目 `look` を `EN_MODEL` で4体に割り当て、色は敵ごとの `hue` で変わる。WebGL が使えない・動きを減らす設定のときは静止画のまま。影絵（`.sil`）と40px未満は動かさない。
- 戦力：器官のレア度ごとの目安 `RP`（N 30 〜 Ω 1300、1段で約1.45倍）、`GEAR_K=400`。転生は足し算で効く。
- 討伐：敵の HP は戦力と日数から。発生中の敵はタスク・集中・放置のあいだに相棒がじわじわ削る（`PASS`）。強攻撃券のまとめ使いは討伐済みの敵だけ。必殺は威力×8（HP無視の即死はなし）。
- ガチャが器官の主な入手先。討伐のドロップは控えめ（`rollGearRar`）。

## 作業のしかた（持ち主の希望）

- 頼まれたこと以外の仕様は勝手に変えない。自分の判断で変えた所は、終わったときにはっきり書く。
- 変えたら実行して確かめる（`npm test`、画面に関わるなら `npm run shots` で見る）。確かめていないことは「未確認」と書く。
- 説明は平易な日本語で短く。飾った言い回しはいらない。
- 数字のインフレに注意（表示は `fmtC()` の万・億表記、`nf()` は桁区切り）。テキストに NaN・undefined・指数表記が出ないこと（scan が検出する）。
- テストで localStorage を書き換えるときは、先に `window.__flushSave()` を呼ぶ（保存のまとめ書きで上書きされるため）。

## 注意

- **フォント `NCL Neovibes`（src/assets/fonts/ncl-neovibes.otf）は「個人利用のみ無料」**。公開リポジトリと公開サイトには入れない（.gitignore 済み）。ファイルが無いときは build が読み込みを外し、見出しは Zen Maru Gothic で表示される。公開で使うなら商用ライセンスを買う。
- アプリ名は画面上「育てるタスク帳」。「たすかりうむ」に変えるかは未決定（変えるなら index.html・app.js・manifest・build.js のタイトル）。
