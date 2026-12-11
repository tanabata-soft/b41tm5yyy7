# ゲーム作品一覧 PWA

tanabata-soft のゲーム系作品の一覧アプリ。単行本版・デジタルCD版カタログと同型で、こちらは認証なしの GitHub Pages 公開（noindex）。

- 正本データ：`catalog.json`（`works` 配列）
- サムネイル：`thumbs/<id>.png`
- バージョン：`version.js`（画面表示と Service Worker キャッシュ名の正本。更新のたびに末尾を1つ上げる）

## 新作ゲーム公開時に catalog.json へ追加する手順

ゲーム系には台帳・採番がないため、公開した担当がこのリポジトリへ追加すること。

1. 作品の公開URLが 200 で開けることを確認する。
2. サムネイル（作品のアイコンまたは画面キャプチャ）を `thumbs/<id>.png` に置く。
3. `catalog.json` の `works` に1件追加する。項目：`id`（英数字スラッグ）、`title`、`category`、`status`（公開中）、`date`（公開・更新日。根拠のある日付を使う）、`description`、`howto`（遊び方の要点。確認できた範囲だけ書く）、`url`、`thumb`、`color`（サムネイル背景色）。
4. `generatedAt` を当日に更新し、`version.js` の末尾数字を1つ上げる。
5. push する（GitHub Pages へ自動反映）。公開URLで表示とリンクを確認する。
