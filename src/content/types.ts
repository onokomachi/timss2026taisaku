/**
 * 問題データの形（正本）。算数のジェネレーターも、理科の手書きの問題も、この形で返す。
 * 設計は docs/DESIGN.md の 5〜7 章。
 */

/** TIMSS の認知領域：知識・応用・推論 */
export type Cog = 'K' | 'A' | 'R';

/** 日本で小4の3月までに習うか（learned）、まだ習わないか（later）。later は知るカードを先に出す */
export type JpStatus = 'learned' | 'later';

/** 図。SVG を描く部品が読む。理科の手書き問題では絵文字＋短いラベルで足りるものは emoji を使う */
export type Figure =
  | { type: 'emoji'; items: { emoji: string; label?: string }[] }
  | { type: 'table'; head: string[]; rows: (string | number)[][] }
  | { type: 'bars'; title?: string; labels: string[]; values: number[]; max: number; step: number; unit?: string }
  | { type: 'line'; title?: string; labels: string[]; values: number[]; max: number; step: number; unit?: string }
  | { type: 'pie'; title?: string; labels: string[]; values: number[] }
  | { type: 'picto'; title?: string; labels: string[]; values: number[]; per: number; icon: string }
  | { type: 'svg'; name: string; params?: Record<string, number | string> }; // アプリ側の作図関数の名前

/** 答え方（8種類）。DESIGN.md 5章 */
export type Answer =
  /** 1つえらぶ。correct は choices の添字 */
  | { kind: 'choice'; choices: string[]; correct: number }
  /** すべてえらぶ。correct は正しい添字の集合（1つ以上） */
  | { kind: 'multi'; choices: string[]; correct: number[] }
  /** 数字パッド。unit は答えのうしろに出す単位。decimal で小数点キーを出す */
  | { kind: 'number'; correct: number; unit?: string; decimal?: boolean }
  /** ドラッグして入れる。template の「□」の数＝cards から入れる数。answers は□ごとに正しいカードの添字の候補（同じ値のカードがあるとき複数）。check があればそれで採点 */
  | { kind: 'slots'; template: string; cards: string[]; answers: number[][]; check?: 'answers' | 'custom'; customId?: string }
  /** ならべかえ。items を正しい順に並べた添字が order */
  | { kind: 'order'; items: string[]; order: number[]; firstLabel?: string; lastLabel?: string }
  /** なかま分け。bins のどれに入るか。correct[i] は items[i] の正しい bin の添字 */
  | { kind: 'sort'; bins: string[]; items: string[]; correct: number[] }
  /** 画面の定規（10cm・mm）。図の線分の長さ mm。tolerance は mm */
  | { kind: 'ruler'; lengthMm: number; angleDeg: number; tolerance: number; unit: 'mm' | 'cm' }
  /** グラフを作る。bars の index 番目を target までのばす（step ずつ止まる） */
  | { kind: 'graph'; labels: string[]; values: (number | null)[]; target: number[]; max: number; step: number };

/** 推論の2段目：「そう考えた理由を えらぼう」 */
export interface ReasonStep {
  prompt: string; // 例：'そう 考えた 理由を えらぼう'
  choices: string[];
  correct: number;
}

export interface Item {
  /** スキル内で一意。手書きは '<skillId>-01' のように。ジェネレーターは種＋値から作る */
  id: string;
  skillId: string;
  cog: Cog;
  /** 問題文。ひらがな多め・小4までの漢字。数字は算用数字 */
  stem: string;
  figure?: Figure;
  answer: Answer;
  reason?: ReasonStep;
  /** 正解のあとにも出す、短い解説（1〜3文）。答えをくり返すだけにしない */
  explain: string;
  /**
   * まちがえたときの診断。答え方ごとに「この選択肢（またはこの値）をえらんだら、この誤解」。
   * choice/multi は選択肢の添字、number は値の文字列（例 '2848'）、それ以外は 'any'。
   * miss は MISS の名前（英小文字・ハイフン。子どもの答えの値を入れない）
   */
  diagnose?: { when: string; miss: string; hint: string }[];
  /** 1〜3（やさしい・ふつう・むずかしい） */
  level: 1 | 2 | 3;
  /** 生活の場面つきか（算数は約85%を場面つきにする） */
  context: boolean;
}

/** 知るカード（未習スキルの入口・分野たんけんの最初）。読んだら必ず1問答える */
export interface KnowCard {
  skillId: string;
  title: string;
  /** 3〜5文。小4に分かることばで */
  body: string[];
  figure?: Figure;
  /** くらしと つながる 1行（有用性） */
  life: string;
}

/** 見本（作業例）：手順を1つずつ見せる。分野たんけんの「見本→半分見本→自分で」の材料 */
export interface WorkedExample {
  skillId: string;
  stem: string;
  figure?: Figure;
  steps: string[];
  answerText: string;
}

/** スキル1つぶん（TIMSS のトピック1つ） */
export interface SkillDef {
  id: string;
  subject: 'math' | 'sci';
  module: string;
  label: string; // 子どもに見せる名前（ひらがな多め）
  desc: string; // できるようになること
  timss: string; // 枠組みの番号と英語の要約（先生・カタログ用）
  jp: JpStatus;
  jpNote: string; // 例：'小5で ならう（異分母）'
}
