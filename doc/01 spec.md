# フジ物産 採用向け適職診断チャットアプリ 仕様書

## 1. プロダクト概要

### 1.1 基本情報

| 項目 | 内容 |
|------|------|
| 名称（仮） | フジ物産 適職診断チャット |
| 種別 | Webアプリケーション（PWA対応） |
| 対象ユーザー | フジ物産への入社を検討している求職者（新卒・中途）、自分に合う仕事が分からない学生・社会人 |

### 1.2 コンセプト

チャット形式の対話を通じてユーザーの回答を取得し、その内容をもとに簡易的な適職診断を行う。診断結果を通じて、「フジ物産にはどのような職種・業種があるのか」「ユーザーの志向や強みに合いそうな仕事は何か」を求職者向けにわかりやすく伝える。また、会社についての質問・就職活動に関する不安や疑問にもAIが即座に回答し、「診断して終わり」ではなく、仕事理解・会社理解につながる導線を意識した設計とする。

**主な特徴**:
- チャット形式で直感的に操作できるUI
- 学生でも迷わず使える、シンプルで分かりやすいUX
- フジ物産のブランドカラー・世界観を反映した、かっこいいビジュアルデザイン
- AI（Claude API）による自然な対話と即時回答
- 診断後の面談予約機能

---

## 2. 技術スタック

| レイヤー | 技術 |
|----------|------|
| フロントエンド | Next.js 15 (App Router) + TypeScript + Tailwind CSS |
| バックエンド | Next.js API Routes |
| データベース | PostgreSQL 16 |
| ORM | Prisma 6 |
| 認証 | NextAuth.js v5 (匿名セッション + メール登録) |
| AI | Claude API (Anthropic) - Sonnet 4.5 |
| ストレージ | Vercel Blob (画像・ファイル用) |
| デプロイ | Vercel |

---

## 3. 機能一覧

| ID | 機能名 | 概要 | 優先度 |
|----|--------|------|--------|
| F-1 | チャット形式の適職診断 | 15問のチャット形式質問で適職を診断 | P0 |
| F-2 | AI診断ロジック | Claude APIを活用した診断結果生成 | P0 |
| F-3 | 診断結果表示 | おすすめ職種・業種の詳細表示 | P0 |
| F-4 | 継続型AIチャット | 診断後も同じチャット画面で会社・就活の質問が可能 | P0 |
| F-5 | 面談予約機能 | 診断後に面談予約フォーム表示・情報送信 | P0 |
| F-6 | 匿名セッション管理 | ニックネームのみで診断開始可能 | P0 |
| F-7 | チャット履歴保存 | ユーザーごとのチャット履歴保存・再開 | P1 |
| F-8 | 管理画面（統計閲覧） | 診断結果の統計データ・ユーザー情報確認 | P1 |
| F-9 | 管理画面（チャット履歴） | ユーザーのチャット内容確認 | P1 |
| F-10 | ナレッジベース管理 | AIが参照する会社情報FAQの登録・更新 | P2 |

**優先度**: P0 = MVP必須、P1 = MVP推奨、P2 = 将来対応

---

## 4. 主要ビジネスルール

### 4.1 診断ルール

| ルール | 仕様 |
|--------|------|
| 質問数 | 15問（固定） |
| 診断対象職種 | 事務、BtoB営業、BtoC営業、製造業、養殖業、飲食業、調理師、人事、経理 など |
| 診断結果 | 最大3つの適職を提示（第1候補〜第3候補） |
| 診断ロジック | Claude APIを使用し、回答内容から適職を分析 |
| 診断時間 | 目安5〜10分 |

### 4.2 チャットルール

| ルール | 仕様 |
|--------|------|
| AI応答 | Claude API（Sonnet 4.5）による即時回答 |
| 応答内容 | フジ物産の事業内容・職種・就活全般に関する質問に回答 |
| ナレッジベース | 管理者が登録したFAQ・会社情報を優先的に参照 |
| 管理者チェック | AIが即時回答し、管理者は後から履歴確認 |

### 4.3 匿名セッション・登録ルール

| ルール | 仕様 |
|--------|------|
| 初回アクセス | ニックネーム入力のみで診断開始可能 |
| セッション保持 | ブラウザにセッションIDを保存（localStorage） |
| 面談予約時 | メールアドレス・氏名・電話番号・その他要望を入力 |
| 個人情報保護 | 面談予約前はニックネームのみ、予約時に本情報取得 |

---

## 5. エンティティ

### 5.1 主要エンティティ

| エンティティ | 説明 | 主要属性 |
|-------------|------|---------|
| User | ユーザー（匿名 or 登録済み） | id, nickname, email, name, phone, createdAt |
| ChatSession | チャットセッション | id, userId, sessionToken, startedAt, lastActivityAt |
| Message | チャットメッセージ | id, sessionId, role (user/assistant), content, timestamp |
| DiagnosisResult | 診断結果 | id, sessionId, resultData (JSON), createdAt |
| InterviewRequest | 面談予約リクエスト | id, userId, sessionId, email, name, phone, remarks, status, createdAt |
| KnowledgeBase | ナレッジベース（FAQ） | id, category, question, answer, priority, isActive |

### 5.2 管理者関連

| エンティティ | 説明 |
|-------------|------|
| Admin | 管理者アカウント | id, email, passwordHash, role, createdAt |
| AdminSession | 管理者セッション | id, adminId, token, expiresAt |

### 5.3 主要な関連

```
User 1──N ChatSession
ChatSession 1──N Message
ChatSession 1──1 DiagnosisResult
User 1──N InterviewRequest
ChatSession 1──1 InterviewRequest
```

---

## 6. 画面・URL設計

### 6.1 画面一覧

| パス | 画面名 | 認証 |
|------|--------|------|
| `/` | トップページ（ランディング） | 不要 |
| `/chat` | チャット画面（診断 + 質問対応） | セッション必須 |
| `/chat/result` | 診断結果表示 | セッション必須 |
| `/interview/request` | 面談予約フォーム | セッション必須 |
| `/interview/complete` | 面談予約完了画面 | セッション必須 |
| `/admin/login` | 管理者ログイン | 不要 |
| `/admin/dashboard` | 管理画面ダッシュボード | 管理者 |
| `/admin/users` | ユーザー一覧 | 管理者 |
| `/admin/chats` | チャット履歴一覧 | 管理者 |
| `/admin/interviews` | 面談予約一覧 | 管理者 |
| `/admin/knowledge` | ナレッジベース管理 | 管理者 |

### 6.2 主要フロー

**初回アクセスフロー**:
```
トップページ → ニックネーム入力 → チャット画面（診断開始）
```

**診断〜面談予約フロー**:
```
チャット画面（15問の診断質問） 
→ 診断結果表示 
→ 「そのまま質問を続ける」または「面談予約する」
→ 面談予約フォーム（メール・氏名・電話番号入力）
→ 予約完了画面
```

**継続チャットフロー**:
```
診断結果表示後、チャット画面に戻る 
→ 会社・就活に関する自由な質問をAIに投げかける 
→ いつでも面談予約可能
```

---

## 7. 認証・認可

### 7.1 認可レベル

| レベル | 説明 |
|--------|------|
| Public | 認証不要（トップページ） |
| Session | セッションIDが必要（チャット・診断・面談予約） |
| Admin | 管理者のみ（管理画面） |

### 7.2 セッション管理ポリシー

| 条件 | 動作 |
|------|------|
| 初回アクセス | ニックネーム入力 → セッションID生成 → localStorage保存 |
| 2回目以降 | localStorageのセッションIDで自動ログイン |
| 面談予約時 | メール・氏名・電話番号を追加入力 → Userレコード更新 |
| セッション有効期限 | 30日間（最終アクティビティから） |

> セキュリティ上、個人情報は面談予約時まで取得しない。

---

## 8. API概要

### 8.1 共通仕様

| 項目 | 仕様 |
|------|------|
| ベースURL | `/api` |
| 認証ヘッダー | `X-Session-Token: <SESSION_TOKEN>` （ユーザー）<br>`Authorization: Bearer <JWT>` （管理者） |
| レスポンス形式 | `{ "data": ... }` または `{ "error": { "code": "...", "message": "..." } }` |
| 日時形式 | ISO 8601 UTC（例: `2025-03-01T05:00:00.000Z`） |

### 8.2 主要エンドポイント

#### ユーザー向けAPI

| メソッド | パス | 説明 | 認可 |
|----------|------|------|------|
| POST | /api/session/create | セッション作成（ニックネーム登録） | Public |
| GET | /api/session/verify | セッション検証 | Session |
| POST | /api/chat/send | メッセージ送信 | Session |
| GET | /api/chat/history | チャット履歴取得 | Session |
| POST | /api/diagnosis/start | 診断開始 | Session |
| POST | /api/diagnosis/answer | 診断回答送信 | Session |
| GET | /api/diagnosis/result | 診断結果取得 | Session |
| POST | /api/interview/request | 面談予約申請 | Session |

#### 管理者向けAPI

| メソッド | パス | 説明 | 認可 |
|----------|------|------|------|
| POST | /api/admin/auth/login | 管理者ログイン | Public |
| POST | /api/admin/auth/logout | 管理者ログアウト | Admin |
| GET | /api/admin/users | ユーザー一覧取得 | Admin |
| GET | /api/admin/users/:id | ユーザー詳細取得 | Admin |
| GET | /api/admin/chats | チャット履歴一覧 | Admin |
| GET | /api/admin/chats/:sessionId | 特定チャット詳細 | Admin |
| GET | /api/admin/interviews | 面談予約一覧 | Admin |
| PATCH | /api/admin/interviews/:id | 面談ステータス更新 | Admin |
| GET | /api/admin/stats/overview | 統計サマリー取得 | Admin |

---

## 9. 非機能要件

### 9.1 パフォーマンス

| 項目 | 要件 |
|------|------|
| ページ読み込み | LCP 2.5秒以内 |
| API応答時間 | p95で1秒以内（AI応答を除く） |
| AI応答時間 | ストリーミングで3秒以内に最初のトークン返却 |
| 同時接続数 | 100ユーザー対応 |

### 9.2 セキュリティ

| 項目 | 要件 |
|------|------|
| セッションID | UUID v4（128bit） |
| 管理者パスワード | bcrypt ハッシュ化（10 rounds） |
| HTTPS | 全通信SSL/TLS暗号化 |
| CSRF対策 | Next.js標準のCSRF保護 |

### 9.3 必須環境変数

| 変数名 | 説明 |
|--------|------|
| `DATABASE_URL` | PostgreSQL接続文字列 |
| `NEXTAUTH_SECRET` | NextAuth.js用シークレット（32文字以上） |
| `ANTHROPIC_API_KEY` | Claude API キー |
| `ADMIN_EMAIL` | 初期管理者メールアドレス |
| `ADMIN_PASSWORD` | 初期管理者パスワード |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob用トークン（オプション） |

> 詳細は [detailed/06-environment-setup.md](./detailed/06-environment-setup.md) 参照

---

## 10. 詳細ドキュメント参照

| 実装タスク | 参照ファイル |
|-----------|-------------|
| 全体像・用語確認 | [detailed/00-index.md](./detailed/00-index.md), [detailed/01-product-overview.md](./detailed/01-product-overview.md) |
| 機能要件詳細 | [detailed/02-functional-requirements.md](./detailed/02-functional-requirements.md) |
| 画面詳細実装 | [detailed/03-screen-design.md](./detailed/03-screen-design.md) |
| DB設計・ORM | [detailed/04-data-model.md](./detailed/04-data-model.md) |
| API詳細実装 | [detailed/05-api-specification.md](./detailed/05-api-specification.md) |
| 環境構築 | [detailed/06-environment-setup.md](./detailed/06-environment-setup.md) |
| テスト実装 | [detailed/07-testing-strategy.md](./detailed/07-testing-strategy.md) |
| AI統合ガイド | [detailed/08-ai-integration.md](./detailed/08-ai-integration.md) |

---

## 更新履歴

| 日付 | 変更内容 |
|------|---------|
| 2025-02-02 | 初版作成 |
