# TIMSS たいさく（timss2026taisaku）

学級ポータルの一部。種類: **math**／app_id: `timss4`。小4 TIMSS（算数＋理科）対策。設計の正本は `docs/DESIGN.md`（読むだけ。直さない）。

## このアプリだけのこと
- **スキル表は `src/content/skills.ts`（記録の名前 skillId の正本。算数20・理科31）、型は `src/content/types.ts`。** この2つは直さない（足りない型は別ファイルで足す）。
  理科の中身は `src/content/sci/bio.ts`・`physEarth.ts`（別担当）。`sci/index.ts` が合わせて `SCI_ITEMS/CARDS/EXAMPLES` を出す。
- **算数の問題は生成器**：`src/content/math/<wn|eq|fd|ms|gm|dt>.ts` が `(level 1|2|3, rng) => Item`。`gen.ts` の `makeGen`（テンプレートの重み・level 絞り・検査つき再抽選）と `TUNE`（テンプレートごとの重み・場面の前置き＝`context:true` にする）を使う。
  知るカード・見本は `math/cards.ts`、たんけん課題（PSI）は `content/psi.ts`（`makeEnsoku(seed)`・`makeMebae(seed)`）、次の問題の選び方は `lib/picker.ts`（kit の review スケジューラ＝Leitner 1・3・7・14・30日）。
- **答え方の部品は `src/components/answers/`**：choice・multi・number（kit/family の `Keypad`）・slots・order・sort・ruler・graph ＋ 推論の2段目 `ReasonAns`。ドラッグは `useDnD.tsx`（Pointer Events・`touch-action:none`）。
  **ドラッグしなくても「タップで選んで、タップで置く」で必ず答えられる**こと。押せるものは 44×44px 以上・文字 12px 以上・ボタンは `white-space: nowrap`・`<select>` は使わない。「こたえる」を押すまで採点しない。
- **問題の約束**（`validate.ts` が見る）：graph の `target[i]` は「できあがりの値」で `values[i]` が数のところは同じ値／ruler の diagnose の `when` は `plus:N`（0の位置ずれ）・`unit`・`any`／multi の diagnose の `when` は `missing`・`extra` も使える／
  slots の `customId` は `max|min|closest:N`／選ぶ問題は 2〜6こ・2段目の理由は choice・multi・number のあとに付けられる／number の答えは問題文に書かない／診断は正答で発火しない。
  練習の問題は **1問1回**（まちがえても答えと解説を見せて次へ）。図は `Figure` の `svg`（`content/figNames.ts` の name → `components/figures/svgFigures.tsx`）。
- **モード**：きょうの5問（わすれかけ2＋まだ2＋新しい1・算数と理科をまぜる）／分野たんけん（カード→見本→半分見本→自分で5問・`useAdaptive`）／本番もぎ（18分・36分。とちゅうで正誤を出さない・旗・見直し・時計はかくせる）／たんけん課題（PSI 2つ）／ずかん（理科カード。初めて正解で1枚）。
  画面は `src/components/screens/`、1問の画面は `components/round/`（`QuestionRound`＝こたえる→（理由）→解説）。
- **中身の約束の正本は `docs/CONTENT-CHECK.md`**：形・立体・回路・てこは必ず絵で見せる（名前の暗記は聞かない）／習っていない言葉は同じ文で意味を言う／小5以上の計算（％・通分）を使わない／正解は1つ。`verify` が一部を見る。日本の小4でまだ習わない問題の札は `src/content/ahead.ts`。
- **図のヒントの正本は `docs/HINT-DESIGN.md`**：算数の全型に `help`（`content/hint.ts`。答えは書かない＝`helpLeaks` が作りなおす）。練習だけに出し、見て正解すると △（端末では0.5問・連続は切らない・翌日もう一度。ポータルへは `correct:false`・まちがいの型「ヒントを見てできた」）。本番もぎ・たんけん課題には出さない。図は `components/figures/hintFigs.tsx`・`sciFigs.tsx`。
- **記録**：練習の問題は `recordResult`（moduleId `today`・`explore`、skillId＝その問題のスキルID）。本番もぎは `mock-math`・`mock-sci`、たんけん課題は `psi-ensoku`・`psi-mebae`（`lib/record.ts` の `recordSet`。復習のスケジュールには入れない）。
  送り方は手本の算数アプリと同じ（`services/progressRepository.ts` の `createSyncedStorage`）。**答えの値・問題の数字は送らない。**
- **まちがいの型の名前は `src/lib/missTypes.ts` の `MISS`（PRISM が数える）。** diagnose の `miss` はここに集める。キーは英字ハイフン、表に出す名前は日本語（`missLabel`）。足すだけ（名前を変えない）。
- 子どもの画面に正答率（％）・順位・他の子との比較・「できていない数」を出さない。個人ランキングは作らない。ほめ言葉は family の `lib/praise.ts`（努力・工夫をほめる）。
  **国のデータとの くらべっこ だけは よい**（先生の決定 2026-12-22。`docs/WORLD-RECORD.md`）：「せかいの 中の きみ」は 本番もぎから「めやす」（4ステージ・15歩）を出し、公式の TIMSS 2023 の表（`src/content/world.ts`）と ならべる。点数・順位・全部の国の順位表は 出さない。くらべる国は 子どもが1つ えらぶ。
- **「がくしゅうの きろく」と めやすの材料は `src/store/answerStore.ts`（`timss4_answers_v1`・この端末だけ）。** 計算は `lib/insight.ts`・`lib/world.ts`、検査は `scripts/verify-world.ts`。ポータルへ送る記録の形は 変えない。
- **見た目は「TIMSS ワールドチャレンジ」（白と青の ニューモーフィズム＋すりガラス）。正本は `docs/UI-DESIGN.md`。** ふくらみ（`nm-raised`）＝押せる・矢印か色の字を必ずつける／ぬった青（`nm-primary`）＝いちばんのボタン・1画面1つ／くぼみ（`nm-inset`）＝入れ物・みぞ・まだ。選んだ状態は色＋チェック（くぼみだけにしない）。算数は青（`brand`）、理科は空色よりの青（`sci`）。すりガラス（`glass`）は青い光・中身の上だけ。`prefers-reduced-motion` を守る。iPad 横・縦で崩さない。
  **問題文・図・解答欄は見た目を変えない**：`QuestionBody` の `.q-sheet` の中だけ前の色のトークンに戻している。共通ファイル（AppShell・GoalRing）の見た目は `src/index.css` のセレクタで合わせる。
  画面の言葉は「エリア」「わざ」「コレクション」「スペシャル エリア」（コードの名前 explore・zukan・psi と記録の名前は前のまま）。分野の問いかけは `src/content/roomHooks.ts`（答えは書かない）。
  置物・作品の絵は使わない（先生の決定）。分野の目印は `src/components/ui/RoomIcon.tsx`（青いガラスのタイル＋線のアイコン）。
- localStorage のキーは `timss4_` ではじめる（`timss4_progress_v1`・`timss4_settings_v1`・`timss4_profile_v1`）。環境変数は `src/lib/portal.ts` だけが読む（共通ファイル `src/main.tsx` は kit の版）。
- **`npm run verify`（`scripts/verify-items.ts`）**：算数20スキル×各level×3000回（`VERIFY_N` で回数を変えられる）で、答え方ごとの正しさ・診断・各スキル20通り以上・場面つき80%以上・cog の割合・DESIGN 7章の例1〜3が出ること、
  算数のカード・見本、理科31スキルの カード・見本・問題6つ以上・id重複なし、PSI を種300個ぶん作って検査。
- 1問だけ画面で見る道具：`npm run dev` で `/scripts/harness.html?skill=wn-place&kind=slots&lv=3&seed=2`（`kind` は答え方・`tpl` でテンプレート指定）。開発専用。
- 動画・画像などの大きな素材は、このアプリの `public/` に入れない（共通置き場 `onokomachi/learning-media`）。

## 確かめ方
- `npm run check`（学級ポータルのルール点検・型チェック・性質テスト・ビルド）
- 共通ファイルを kit の版にそろえる: `npx learning-app-kit-platform fix`

<!-- platform:begin（learning-app-kit が配る。手で書きかえない。直すときは kit の platform/CLAUDE.common.md） -->
## 学級ポータル共通のルール（learning-app-kit が配る。ここは手で書きかえない）

このリポジトリは、複数のアプリがつながった1つの仕組み（学級ポータル）の一部です。
1つのアプリだけを見て直すと、ほかのアプリ・先生用画面（PRISM）・データベースとずれます。

- **構成**: `learning-app-kit`（共通部品・記録の送信・カタログ・実力の階段）／単元アプリ（算数・国語）／
  `class-portal-teacher`（PRISM・先生用）／`class-portal-kids`（子ども用ハブ）／Supabase `gakkyu-portal`／
  `onokomachi-master-DB`（知識集）。
- **始めと終わり**: 作業の前に kb スキルで関係する知見を引く。直したこと・分かったことは最後に kb save で残す。
- **作業の分けかた**: 計画・点検・判断・PR とマージは Opus、実装は Sonnet（effort high）のサブエージェント、読むだけの調査・要約・機械的な作業は Haiku に分ける（kb の `decisions/three-model-orchestration-opus-sonnet-haiku.md`）。
- **共通ファイルは、このリポジトリで直さない。** どれが共通ファイルかは `npm run platform` が教える。
  直すときは learning-app-kit の `platform/families/<種類>/files/` を直して kit の版を上げ、
  各アプリで kit を上げてから `npx learning-app-kit-platform fix` で配る（1つのアプリだけ直すと、直しが届かない）。
- **記録の名前（skillId）はカタログの skill_id と同じ文字列にする。** レベルIDがすでに `compare-basic` なら、
  前に何かを足さない。問題・レベルを足したり名前を変えたりしたら、カタログを作り直して kit に入れる（portal-connect スキル）。
- **送る記録の形・データベースの表・PRISM の画面に関わる変更**は、関係するリポジトリを全部つないだセッションで行う。
  単体のセッションで気づいたら、直さずに PR とユーザーへの報告に「全体セッションで直すこと」として書く。
- **1人ぶんの記録（`learning_event`）を毎回ぜんぶ読む作りにしない。** 集計ずみの表（`learning_daily`・`skill_state` など）か、保存した結果を読む。
  サーバの関数・view・アプリを足したら、1人ぶんを読む量を測る（portal-connect スキルの Step 5）。読みすぎるとメモリ不足で全アプリが止まる（kb の `bugs/supabase-free-tier-memory-thrash-scattered-rows.md`）。
- **読む・送る・計算する量を、使う人と場面で段に分ける。** 子どもの画面は軽い値（スタミナ・回数）だけ、くわしい中身は先生の画面だけが読む。
  対戦・部屋づくりなど授業中に集中する操作で、セーブを丸ごと送らない・サーバで読まない（要る数項目だけ渡す）。
  重い計算は変わった子だけ・間をあけ、見る人が来たときにその場で直す。子どもの操作は通信の返事を待たせない（kb の `patterns/tiered-reads-light-for-kids-deep-for-teacher.md`）。
- **学習の記録は kit が約30秒ごとにまとめて送る。** 3秒に戻さない。答えた直後にサーバの値を読む・使う所（スタミナ・きょうの分・出撃）を足すときは、
  先に `flushPendingSync()` を待つ。解く画面を閉じたときも呼ぶ（kb の `patterns/portal-traffic-saving-map-kit-rules.md`）。
- **kit はコミットのSHAで固定している。** 上げるときは `npx learning-app-kit-platform update` → `npm run check`。
- **新しいアプリは、作りはじめに `npx learning-app-kit-platform init <種類>`**（math / kokugo / portal / standalone）。
  CLAUDE.md・共通ファイル・CI・build 前の点検がそろう。そのあと CLAUDE.md の上の段にアプリだけのことを書く。
- 子どもの氏名は扱わない（出席番号だけ）。APIキー・トークン・パスワードはファイルにも知識集にも書かない。
- **終わる前に `npm run check` を通す**（このルールの点検 `npm run platform` も入っている）。
- PR の本文に「ほかのアプリ・PRISM・データベースへの影響」を1行書く（無ければ「なし」）。
- 毎週月曜の朝、各アプリの CI が kit を最新に上げ、`npm run check` が通れば main に自動で反映する（Vercel が本番に出す。持ち主の操作は要らない）。
  失敗のメールが来たら（kit の変更でアプリが通らない／CI の設定が変わる更新）、全体セッションで直す。
  kit の変更は、全アプリに月曜の朝いっせいに届く。kit の PR では「ほかのアプリへの影響」を必ず書く。
- Vercel の build の前にもこの点検が走る（`prebuild`）。ずれたままでは本番に出ない。
<!-- platform:end -->
