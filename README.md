# 文字サイコロゲーム

6個の文字サイコロを振り、成立した役の合計得点を競うゲームです。

## 必要環境

- Node.js 20.9 以上推奨
- npm

## 起動方法

```bash
npm install
npm run dev
```

ブラウザで http://localhost:3000 を開きます。

## 本番ビルド確認

```bash
npm run build
npm run start
```

## ゲームルール

- サイコロは6個。各サイコロの面は「な・が・お・て・る・き」。
- 各ターンの最初に6個すべてを振ります。
- 残したいサイコロをクリックして選び、残りを振り直します。
- 振り直しは最大2回です。
- 途中で「役を確定」してターンを終了することもできます。
- 6個の出目を左から連結した文字列に役の文字列が含まれていれば成立します。
- 役同士で同じサイコロを使っていても、それぞれ加点します。
- 1ターンで同じ役が複数箇所に出現しても、その役は1回分だけ加点します。
- 全10ターン終了時に合計点を表示します。

## 役・得点・ターン数の変更

`src/lib/gameConfig.ts` を編集してください。

### 役を追加する例

```ts
{
  name: "てるき",
  pattern: "てるき",
  point: 5,
}
```

- `name`: 画面に表示する役名
- `pattern`: 出目に含まれているか判定する文字列（順番も完全一致）
- `point`: 得点

`GAME_CONFIG.turnCount` を変更すると1ゲームのターン数を変更できます。
`GAME_CONFIG.rerollLimit` で振り直し回数を変更できます。

## ファイル構成

```text
moji-dice-game/
├── public/
│   └── (画像・アイコンなどを置く場所)
├── src/
│   ├── app/
│   │   ├── globals.css       # 画面デザイン
│   │   ├── layout.tsx        # ページ全体の共通設定
│   │   └── page.tsx          # ゲーム画面・操作
│   └── lib/
│       ├── gameConfig.ts     # ★役・得点・ゲーム設定
│       └── gameLogic.ts      # サイコロ・役判定・得点計算
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── README.md
└── tsconfig.json
```

## GitHubへの登録

プロジェクトのフォルダで以下を実行します。

```bash
git init
git add .
git commit -m "Initial commit: moji dice game"
git branch -M main
git remote add origin https://github.com/ユーザー名/リポジトリ名.git
git push -u origin main
```

GitHub側で空のリポジトリを作成してから `git remote add` を実行してください。
