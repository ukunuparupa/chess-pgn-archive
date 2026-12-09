# chess-pgn-archive

Chess.com の対局棋譜（PGN）を Google Apps Script (GAS) で定期取得し、Google Drive に 1 対局 1 ファイルの Markdown（`.md`）として保存するプロジェクトです。

## 特徴

- **対象対局**: Rapid / Blitz / Daily の通常チェス（ボット戦除外、レート戦・ノンレート戦どちらも対象）
- **初回バックフィル対応**: 過去の全月アーカイブを古い順に取得し、4 分 30 秒を超えたら進捗を保存して次回実行で再開
- **差分同期**: 初回完了後は直近 2 か月分から新着対局のみを取得
- **TypeScript + esbuild + clasp**: `src/` を TypeScript で型安全に開発し、`dist/` にバンドルして `clasp push` で GAS へデプロイ

## ディレクトリ構成

```text
chess-pgn-archive/
├── src/
│   ├── appsscript.json   # GAS マニフェスト（タイムゾーン・権限スコープ）
│   ├── config.ts         # 設定値・ScriptProperties キー
│   ├── types.ts          # Chess.com API / 内部データ型定義
│   ├── chesscom.ts       # Chess.com API 呼び出し・対局フィルタリング
│   ├── markdown.ts       # 対局データ → Markdown ファイル生成
│   ├── drive.ts          # Google Drive フォルダ・ファイル操作
│   └── main.ts           # GAS エントリポイント（fetchNewChessGames / resetSyncState）
├── build.mjs             # esbuild による dist/ ビルドスクリプト
├── .clasp.json.example   # clasp 設定のひな形
├── package.json
└── tsconfig.json
```

## セットアップ

### 1. 依存パッケージのインストール

```bash
npm install
```

### 2. GAS プロジェクトとの紐付け（`clasp`）

```bash
clasp login
```

既存の GAS プロジェクトに紐付ける場合は、`.clasp.json.example` を `.clasp.json` にコピーして `scriptId` を設定します。新規作成する場合は以下を実行します。

```bash
clasp create --type standalone --title "chess-pgn-archive" --rootDir dist
```

### 3. ビルド & デプロイ

```bash
npm run build
clasp push
```

（または `npm run push` でビルドから反映まで一括実行できます）

### 4. GAS 側での初回実行とトリガー設定

1. Apps Script エディタで `fetchNewChessGames` を手動実行し、Google Drive および外部通信の権限を承認する。
2. 対局数が多く 4 分 30 秒で途中保存された場合は、完了ログが出るまで再度 `fetchNewChessGames` を実行する。
3. トリガー設定で `fetchNewChessGames` を時間主導型（例：毎日 午前 4〜5 時）に登録する。
