# bokuno-site

美容室グループ bokuno の会社サイト。依存パッケージなしの静的サイト生成（`node build.mjs`）。

- 文章・店舗情報は `content/*.json`、ページの型は `src/templates.mjs`、見た目は `src/styles.css`。
  文言の変更で `src/` を触らない。型の変更で `content/` に文言を埋め込まない。
- **店舗の住所・電話・営業時間・料金、会社情報、求人条件は、依頼者から渡されたデータにあるものだけを書く。**
  推測で補わない。分からない項目は空文字にする（空の項目はページに出ない）。
- 店舗の一覧・個別ページ・求人ページは `content/shops.json` から同じ型で生成する。店舗ごとに HTML を手書きしない。
- 都道府県を増やすときは `content/site.json` の `prefectureOrder` にも追加する（無いとビルドが止まる）。
- リンクは必ず `url()` を通す（GitHub Pages のサブパス配信に対応するため）。
- お問い合わせフォームは本番（ロリポップ）の `public/inquiry/send.php` で info@ 宛に送信する。GitHub Pages など PHP が動かない場所では送れない。
- 変更後は `node build.mjs` が通ることと、`npm run dev` でスマホ幅（375px）と PC 幅の表示を確認する。
- `editor/` は手動編集用の画面（`/__editor/`、`npm run dev` のときだけ動く）。`content/*.json` をそのままフォームにしているので、
  `content/` にキーを足したら `editor/editor.js` の `LABELS` / `SECTIONS` に日本語の名前を足す。公開物（`dist/`）には入れない。
