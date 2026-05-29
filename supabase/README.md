# Supabase バックエンド

このアプリの Supabase プロジェクトには、以下のマイグレーションが**適用済み**です
（MCP 経由で適用。プロジェクト: ap-northeast-1 / 東京）。

| 順 | 名前 | 内容 |
|----|------|------|
| 01 | core_schema | 全テーブル（マスタ・プロフィール・問題・セッション・コイン台帳・バッジ・ショップ・デイリー） |
| 02 | rls_and_grants | RLS 有効化・ポリシー・列レベル権限（コイン直接更新の禁止、正答の非公開） |
| 03 | rpc_functions | `start_session` `submit_answer` `finish_session` `buy_item` `claim_daily_reward` ほか |
| 04-05 | leaderboard | `leaderboard` ビュー・`get_weekly_leaderboard` 関数 |
| 06 | seed_masters | 教科・領域・バッジ・ショップ商品 |
| 10-16 | seed questions | オリジナル算数問題 112問（数52／測定と幾何36／データ24） |
| 17 | cleanup_and_daily | デイリー達成トリガ・本日のデイリーチャレンジ |
| 18-19 | hardening / fix | セキュリティ強化・集計バランス修正 |

## 設計のポイント

- **採点はすべてサーバ側**：`submit_answer`（SECURITY DEFINER）が正誤判定・コイン/XP 付与・
  連続記録・レベル更新を行う。クライアントには正答（`question_answers` /
  `question_options.is_correct`）を渡さない。
- **コイン/スコアは直接 UPDATE 禁止**：`profiles` の該当列は `authenticated` から UPDATE 権限を
  剥奪し、RPC（SECURITY DEFINER）経由でのみ増減。`coin_ledger` に全増減を記録（監査用）。
- **RLS**：全テーブルで有効。ユーザーデータは本人のみ参照可。マスタ・ランキングは公開。

## 必須の手動設定

Supabase ダッシュボードで **Authentication → Anonymous Sign-Ins を ON** にしてください。
（匿名ログインを使用するため）

## 問題の追加方法

`questions` に1行 + 形式に応じて `question_options`（MC）または `question_answers`（数値）を追加。
内容領域（数50%／測定と幾何30%／データ20%）・認知領域（知識40%／応用40%／推論20%）の
比率を保つとバランスが良い。
