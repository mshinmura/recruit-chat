# フジ物産 適職診断チャット

チャット形式の適職診断とAI質問対応を行う採用支援Webアプリです。

---

## アプリの開き方（起動方法）

1. **Node.js をインストール**  
   [https://nodejs.org/](https://nodejs.org/) から LTS 版をダウンロードしてインストールしてください。

2. **ターミナル（コマンドプロンプト）を開く**  
   - このフォルダで右クリック → 「ターミナルで開く」または「PowerShell で開く」  
   - または Windows の「コマンドプロンプト」や「PowerShell」を開き、次のコマンドでこのフォルダに移動します。  
     ```  
     cd "c:\Users\M-Shinmura\Desktop\採用AI診断"
     ```

3. **次のコマンドを順に実行**
   ```bash
   npm install
   npm run dev
   ```

4. **ブラウザで開く**  
   表示された案内のとおり、ブラウザで **http://localhost:3000** を開いてください。

- **初回のみ**：`.env` を作成し、データベースと API キーを設定したうえで、  
  `npx prisma generate` → `npx prisma db push` → `npx prisma db seed` を実行してください。  
  （詳細は下の「セットアップ」を参照）

---

## 技術スタック

- **フロント**: Next.js 15 (App Router) + TypeScript + Tailwind CSS
- **バックエンド**: Next.js API Routes
- **DB**: PostgreSQL + Prisma
- **AI**: Claude API (Anthropic Sonnet)
- **デプロイ**: Vercel

## セットアップ

### 1. 依存関係

```bash
npm install
```

### 2. 環境変数

`.env.example` をコピーして `.env` を作成し、値を設定してください。

```bash
cp .env.example .env
```

必須: `DATABASE_URL`, `NEXTAUTH_SECRET`, `ANTHROPIC_API_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`

### 3. データベース

```bash
npx prisma generate
npx prisma db push
npx prisma db seed
```

### 4. 起動

```bash
npm run dev
```

ブラウザで http://localhost:3000 を開きます。

## 主な画面

| パス | 説明 |
|------|------|
| `/` | トップ（ニックネーム入力で診断開始） |
| `/chat` | チャット・適職診断（15問） |
| `/chat/result` | 診断結果 |
| `/interview/request` | 面談予約フォーム |
| `/interview/complete` | 面談予約完了 |
| `/admin/login` | 管理者ログイン |
| `/admin/dashboard` | 管理ダッシュボード |
| `/admin/users` | ユーザー一覧 |
| `/admin/chats` | チャット履歴一覧 |
| `/admin/interviews` | 面談予約一覧 |
| `/admin/knowledge` | ナレッジベース（P2） |

## 仕様

- 仕様書: `doc/01 spec.md`
- マスタープラン: `doc/02 masterplan.md`

## ライセンス

Private - フジ物産 採用用途
