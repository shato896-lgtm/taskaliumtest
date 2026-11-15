# 育てるタスク帳（たすかりうむ）

タスク・予定・習慣・集中タイマーをこなすと、相棒が育ち、水槽が豪華になる Web アプリ。Google AI Challenge 応募用。

- 素の HTML / CSS / JavaScript。保存は端末の中（localStorage）だけ
- AI 機能は Gemini API。キーは各自が設定画面で入れる（その端末にだけ保存）
- スマホのホーム画面に追加でき、電波がなくても開ける

## 手元で動かす

Node.js 18 以上が必要。

```
npm run build   # dist/ と build/ を作る
npm run serve   # http://localhost:8000 で開く
```

テスト（初回だけ `npm install` と `npx playwright install chromium`）:

```
npm test
```

## 公開（GitHub Pages）

1. GitHub で空のリポジトリを作り、このフォルダを push する
2. リポジトリの Settings → Pages → Source を「GitHub Actions」にする
3. 以後 main に push するたびに自動で公開される（`https://<ユーザー名>.github.io/<リポジトリ名>/`）

テスト版は同じ場所の `lv8000.html`（約1年使った状態）と `max.html`（8年）。

## 1ファイル版

`npm run build` で `build/single/taskarium.html` ができる。画像も全部入りなので、そのまま開く・送る・Google AI Studio に添付する用途に使える。

## 開発メモ

Claude Code で作業するときの説明は [CLAUDE.md](CLAUDE.md)。
