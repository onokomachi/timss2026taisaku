# TIMSS たいさく（小4 算数＋理科）

学級ポータルの1アプリ（app_id `timss4`、種類 math）。小4の TIMSS 対策。きょうの5問・分野たんけん・本番もぎ・たんけん課題・ずかん。iPad の指操作で使う。

- 構成：Vite 6 / React 19 / TypeScript / Tailwind v4 / zustand / lucide-react / motion
- 共通部品：`learning-app-kit`（コミットのSHAで固定。`npx learning-app-kit-platform update` で上げる）
- 設計：`docs/DESIGN.md`。スキル表：`src/content/skills.ts`。このアプリだけの決まりは `CLAUDE.md`

```
npm install
npm run dev      # http://localhost:3000
npm run check    # 共通ルール点検・型・性質テスト（verify）・ビルド
```

主な場所：`src/content/math/`（算数の問題生成器・カード）、`src/content/sci/`（理科の問題）、`src/components/answers/`（8つの答え方）、`src/components/screens/`（画面）、`scripts/verify-items.ts`（性質テスト）。

環境変数（Supabase のつなぎ先 `VITE_SUPABASE_URL`・`VITE_SUPABASE_PUBLISHABLE_KEY`）は `src/lib/portal.ts` だけが読む。
