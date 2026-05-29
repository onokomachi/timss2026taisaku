# さんすうクエスト 🧮✨ — TIMSS 小4 算数 学習アプリ

小学4年生が、**TIMSS（国際数学・理科教育動向調査）小4 算数の評価枠組み**に
そったオリジナル問題を、ゲーム感覚で学習できる Web アプリです。

> ⚠️ このアプリの問題は TIMSS の公式問題ではありません。著作権に配慮し、
> 公式の**評価枠組み（内容領域・認知領域・出題形式）にもとづくオリジナル練習問題**を
> 収録しています。

## 主な機能（ゲーミフィケーション）

- 🎯 3つのモード：チャレンジ／れんしゅう／デイリーチャレンジ
- 🪙 コイン＆XP：正解でコインとXPを獲得、レベルアップ
- 🔥 れんぞく正解ボーナス、💯 全問正解ボーナス
- 🏆 ランキング（全期間／週間、Realtime更新）
- 🎖️ バッジ収集、🛍️ コインでアバター・かざりを買えるショップ
- 🦊 匿名ログイン（メール不要・ニックネーム＋アバター）

## 技術スタック

| 領域 | 採用 |
|------|------|
| フレームワーク | Next.js 15 (App Router) + TypeScript / Node |
| スタイル | Tailwind CSS v4 |
| アニメーション | Framer Motion + canvas-confetti |
| クライアント状態 | **Zustand**（ウォレット・進行状態・楽観的UI） |
| バックエンド | **Supabase**（Postgres / 匿名Auth / Realtime / RPC） |
| デプロイ | Vercel |

### Zustand と Supabase の分業
- **Supabase が「正データ」**：コイン残高・XP・スコア・所持品。採点とコイン加算は
  すべてサーバ側の RPC（`submit_answer` など / SECURITY DEFINER）で確定し、チートを防ぎます。
- **Zustand が「クライアント状態」**：画面表示・楽観的UI・演出フラグを保持し、RPC の
  戻り値で必ず再同期します（`lib/store.ts`）。端末ローカル設定（効果音）だけ `persist`。

## セットアップ

### 1. 依存インストール
```bash
npm install
```

### 2. 環境変数
`.env.local.example` を `.env.local` にコピーして値を確認してください。
（Supabase プロジェクトはセットアップ済み。値はプロジェクト管理者から共有されます）
```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

### 3. ⚠️ Supabase で「匿名サインイン」を有効化（必須・手動）
Supabase ダッシュボード →
**Authentication → Sign In / Providers → Anonymous Sign-Ins** を **ON** にしてください。
（これがオフだとログインできずアプリが動きません）

### 4. ローカル起動
```bash
npm run dev
# http://localhost:3000
```

## Vercel へのデプロイ

1. Vercel で GitHub リポジトリ `onokomachi/timss2026taisaku` を Import
2. Environment Variables に上記2つを設定
3. Deploy（フレームワークは自動で Next.js 検出）

## データベース構成（Supabase）

マイグレーションは Supabase に適用済みです。主なテーブル/関数：

- マスタ：`subjects` `content_domains` `cognitive_domains` `questions`
  `question_options` `question_answers` `badges` `avatar_items` `daily_challenges`
- ユーザー：`profiles` `quiz_sessions` `attempts` `coin_ledger`
  `user_badges` `user_inventory` `user_daily_progress`
- RPC：`start_session` `submit_answer` `finish_session` `buy_item`
  `claim_daily_reward` `get_weekly_leaderboard`
- ビュー：`leaderboard` `v_question_options`

RLS：全テーブルで有効。コイン/スコア等は直接UPDATE禁止（RPC経由のみ）。
正答（`question_answers` / `question_options.is_correct`）はクライアントへ公開しません。

### 問題の追加
`questions` に行を追加し、MCは `question_options`（`is_correct` を1つ true）、
数値問題は `question_answers`（`correct_value` と `tolerance`）を登録します。
内容領域（数50%／測定と幾何30%／データ20%）と認知領域（知識40%／応用40%／推論20%）の
比率を意識すると出題バランスが保てます。
