/**
 * 算数の問題ジェネレーターの道具。1スキル＝いくつかの「型（Tpl）」。型は (level, rng) から Draft を返す。
 * makeGen が型を選び、id・skillId・level を付け、validateItem で検査して、だめなら作りなおす。
 */
import type { Answer, Item, ReasonStep } from '../types';
import type { Rng } from '../../lib/rng';
import type { MissKey } from '../../lib/missTypes';
import { validateItem } from '../validate';
import { helpLeaks } from '../hint';

export type Lv = 1 | 2 | 3;
export type Draft = Omit<Item, 'id' | 'skillId' | 'level'>;
export interface Tpl {
  name: string;
  /** えらばれやすさ（既定 1） */
  w?: number;
  /** 出す level（既定 すべて） */
  lv?: readonly Lv[];
  f: (lv: Lv, r: Rng) => Draft;
}
export type Gen = (lv: Lv, r: Rng) => Item;

/** 型ごとの作りなおしの数（検査で見る） */
export const genStats: Record<string, { calls: number; retries: number; name: string }> = {};

function hash(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}

/**
 * 場面のない型の調整（w＝出やすさの倍率、scene＝問題文の前に足す生活の場面の1文。足したら context:true）。
 * 場面は算数の中身に ほんとうに かんけいする ものだけを つける。
 */
const TUNE: Record<string, { w?: number; scene?: string }> = {
  'gm-lines.parperp': { scene: '図は、町の 道路を 直線で あらわした ものです。' },
  'gm-lines.cmpangle': { scene: '3つの ドアが ひらいています。ひらいた かたちを 角として くらべます。' },
  'gm-lines.sortang': { scene: '工作で つかう 板の 角を しらべます。' },
  'gm-lines.straight': { scene: '工作で、ゆかに 板を たてかけました。' },
  'gm-lines.rightcount': { scene: '色紙の 角を しらべます。' },
  'gm-shapes.symlen': { scene: 'おり紙で もようを 作ります。' },
  'gm-shapes.point': { scene: 'おり紙を 半分に 折って、切りぬきました。' },
  'gm-shapes.rhombus': { scene: 'おり紙で ひし形を 作りました。' },
  'gm-shapes.axes': { scene: 'おり紙を 折って たしかめます。' },
  'gm-shapes.symmulti': { scene: 'おり紙を 折って、ぴったり 重なるか たしかめます。' },
  'gm-shapes.quadsort': { scene: 'かべの もようの 形を しらべます。' },
  'gm-shapes.triangle': { scene: '形あてクイズです。' },
  'gm-solids.curved': { scene: 'つみ木の はこの 中から えらびます。' },
  'gm-solids.net': { scene: 'さいころを 作る 工作です。' },
  'gm-solids.count': { scene: 'さいころの 形を しらべます。' },
  'gm-solids.sort': { scene: 'つみ木を 分ける ゲームです。' },
  'gm-solids.name': { scene: '立体あてクイズです。' },
  'gm-solids.view': { scene: '立体を 上や 横から 見る ゲームです。' },
  'wn-addsub.add': { w: 0.5 }, 'wn-addsub.sub': { w: 0.5 }, 'wn-addsub.biggest': { w: 0.4 }, 'wn-addsub.multi': { w: 0.4 },
  'wn-muldiv.sort': { w: 0.4 }, 'wn-muldiv.divrem': { w: 0.5 },
  'wn-place.numline': { w: 0.6 }, 'wn-place.same': { w: 0.5 },
  'wn-props.parity-reason': { w: 0.5 }, 'wn-props.parsort': { w: 0.5 }, 'wn-props.divisors': { w: 0.5 },
  'wn-combine.multi': { w: 0.5 },
  'eq-missing.op': { w: 0.5 }, 'eq-missing.equal': { w: 0.5 }, 'eq-missing.drag': { w: 0.5 },
  'eq-model.same': { w: 0.5 }, 'eq-model.order': { w: 0.5 },
  'eq-pattern.cont': { w: 0.5 }, 'eq-pattern.reason': { w: 0.4 }, 'eq-pattern.rule': { w: 0.5 },
  'fd-fraction.order': { w: 0.5 }, 'fd-fraction.sort': { w: 0.5 }, 'fd-fraction.same': { w: 0.5 }, 'fd-fraction.unit': { w: 0.5 }, 'fd-fraction.cmpR': { w: 0.5 },
  'fd-decimal.best': { w: 0.5 }, 'fd-decimal.unit': { w: 0.5 }, 'fd-decimal.tofrac': { w: 0.5 }, 'fd-decimal.fromfrac': { w: 0.5 },
};
const tw = (skillId: string, t: Tpl) => (t.w ?? 1) * (TUNE[`${skillId}.${t.name}`]?.w ?? 1);

export function makeGen(skillId: string, tpls: readonly Tpl[]): Gen {
  return (lv, r) => {
    const ok = tpls.filter((t) => !t.lv || t.lv.includes(lv));
    const total = ok.reduce((s, t) => s + tw(skillId, t), 0);
    let x = r.next() * total;
    let tpl = ok[0]!;
    for (const t of ok) { x -= tw(skillId, t); if (x <= 0) { tpl = t; break; } }
    const key = `${skillId}.${tpl.name}`;
    const st = (genStats[key] ??= { calls: 0, retries: 0, name: key });
    st.calls++;
    let last: string[] = [];
    for (let k = 0; k < 80; k++) {
      let d: Draft;
      try { d = tpl.f(lv, r); } catch (e) { if (e === RETRY) { st.retries++; continue; } throw e; }
      // 推論の2段目の選択肢は、正解が いつも 先頭に ならないよう まぜる
      if (d.reason) {
        const rs = d.reason, cs = r.shuffle(rs.choices);
        d = { ...d, reason: { ...rs, choices: cs, correct: cs.indexOf(rs.choices[rs.correct]!) } };
      }
      const scene = TUNE[key]?.scene;
      if (scene && !d.context) d = { ...d, stem: scene + d.stem, context: true };
      const item: Item = { ...d, id: '', skillId, level: lv };
      last = validateItem(item);
      if (last.length === 0) {
        // ヒントに 答えが 出てしまう 数の ならびは 作りなおす。どうしても 消えない型は ヒントを 出さない（検査で 数える）
        if (helpLeaks(item)) { if (k < 40) { st.retries++; continue; } delete item.help; }
        item.id = `${skillId}.${tpl.name}.${hash(item.stem + JSON.stringify(item.answer))}`;
        return item;
      }
      st.retries++;
      if (last.some((m) => !m.startsWith('~')) && k >= 3) throw new Error(`${key}: ${last.join(' / ')}`);
    }
    throw new Error(`${key}: 作りなおしが続いた: ${last.join(' / ')}`);
  };
}

/** 型の中で「この値だとだめ」と作りなおしたいとき */
export const RETRY = Symbol('retry');
export const again = (): never => { throw RETRY; };

// ---- 文字づかい ----
/** 3けたごとのコンマ（1,234） */
export const fmt = (n: number): string => n.toLocaleString('en-US');
/** 登場する人（男女どちらにもかたよらない名前） */
export const NAMES = ['ゆい', 'そうた', 'みお', 'れん', 'ひなた', 'あおい', 'かい', 'さくら', 'はる', 'ことは', 'りく', 'めい'] as const;
export const name2 = (r: Rng): [string, string] => { const [a, b] = r.sample(NAMES, 2); return [a!, b!]; };

// ---- 答えの作りやすい形 ----
export type W = string | [text: string, miss: MissKey, hint: string];
type Diag = NonNullable<Item['diagnose']>;
type Part = { answer: Answer; diagnose?: Diag };

export interface McOpt {
  /** 選択肢の並べ方（既定：まぜる）。'num' は数の小さい順、'keep' は与えた順（正解を先頭に入れて返す） */
  order?: 'shuffle' | 'num' | 'keep';
  /** 選択肢の数（正解をふくむ）。多すぎるぶんは切る */
  max?: number;
  /** 選択肢を この順に ならべる（正解が いつも 先頭に ならないように。ここに ない ものは うしろ） */
  fixed?: readonly string[];
}

/** 1つえらぶ。wrongs は文字か [文字, miss, hint]。正解と同じ文字・重複は取りのぞく */
export function mc(r: Rng, correct: string, wrongs: readonly W[], o: McOpt = {}): Part {
  const seen = new Set<string>([correct]);
  const ws: { t: string; d?: [MissKey, string] }[] = [];
  for (const w of wrongs) {
    const t = typeof w === 'string' ? w : w[0];
    if (seen.has(t)) continue;
    seen.add(t);
    ws.push(typeof w === 'string' ? { t } : { t, d: [w[1], w[2]] });
  }
  const max = o.max ?? 4;
  // 診断つきをなるべく残す
  const withD = ws.filter((w) => w.d);
  const plain = ws.filter((w) => !w.d);
  const keepW = [...withD, ...r.shuffle(plain)].slice(0, max - 1);
  let all: { t: string; ok: boolean; d?: [MissKey, string] }[] = [...keepW.map((w) => ({ ...w, ok: false })), { t: correct, ok: true }];
  if (o.order === 'num') all.sort((a, b) => Number(a.t.replace(/[^\d.]/g, '')) - Number(b.t.replace(/[^\d.]/g, '')));
  else if (o.fixed) { const pos = (t: string) => { const i = o.fixed!.indexOf(t); return i < 0 ? 99 : i; }; all.sort((a, b) => pos(a.t) - pos(b.t)); }
  else if (o.order === 'keep') all = [...all.filter((x) => x.ok), ...all.filter((x) => !x.ok)];
  else all = r.shuffle(all);
  const diagnose: Diag = [];
  all.forEach((x, i) => { if (x.d) diagnose.push({ when: String(i), miss: x.d[0], hint: x.d[1] }); });
  return { answer: { kind: 'choice', choices: all.map((x) => x.t), correct: all.findIndex((x) => x.ok) }, ...(diagnose.length ? { diagnose } : {}) };
}

/** 推論の2段目「そう考えた理由を えらぼう」。correct を先頭に書く（makeGen がまぜる） */
export function why(correct: string, wrongs: readonly string[], prompt = 'そう 考えた 理由を えらぼう'): ReasonStep {
  return { prompt, choices: [correct, ...wrongs], correct: 0 };
}

/** すべてえらぶ */
export function mm(r: Rng, rights: readonly string[], wrongs: readonly W[], diag?: { missing?: [MissKey, string]; extra?: [MissKey, string] }): Part {
  const items: { t: string; ok: boolean; d?: [MissKey, string] }[] = [
    ...rights.map((t) => ({ t, ok: true })),
    ...wrongs.map((w) => (typeof w === 'string' ? { t: w, ok: false } : { t: w[0], ok: false, d: [w[1], w[2]] as [MissKey, string] })),
  ];
  const seen = new Set<string>();
  const all = r.shuffle(items.filter((x) => (seen.has(x.t) ? false : (seen.add(x.t), true))));
  const diagnose: Diag = [];
  all.forEach((x, i) => { if (x.d) diagnose.push({ when: String(i), miss: x.d[0], hint: x.d[1] }); });
  if (diag?.extra) diagnose.push({ when: 'extra', miss: diag.extra[0], hint: diag.extra[1] });
  if (diag?.missing) diagnose.push({ when: 'missing', miss: diag.missing[0], hint: diag.missing[1] });
  return { answer: { kind: 'multi', choices: all.map((x) => x.t), correct: all.flatMap((x, i) => (x.ok ? [i] : [])) }, ...(diagnose.length ? { diagnose } : {}) };
}

/** 数字パッド。diags は [まちがえた値, miss, hint]（正解と同じ値・重複は取りのぞく） */
export function nm(correct: number, o: { unit?: string; decimal?: boolean } = {}, diags: readonly [number, MissKey, string][] = []): Part {
  const seen = new Set<number>([correct]);
  const diagnose: Diag = [];
  for (const [v, miss, hint] of diags) {
    if (seen.has(v) || !Number.isFinite(v) || v < 0) continue;
    seen.add(v);
    diagnose.push({ when: String(v), miss, hint });
  }
  return { answer: { kind: 'number', correct, ...(o.unit ? { unit: o.unit } : {}), ...(o.decimal ? { decimal: true } : {}) }, ...(diagnose.length ? { diagnose } : {}) };
}

/** ならべかえ。correctOrder は「正しい順」のことば。画面にはまぜて出す */
export function od(r: Rng, correctOrder: readonly string[], o: { firstLabel?: string; lastLabel?: string } = {}): Part {
  let shown = r.shuffle(correctOrder);
  for (let k = 0; k < 20 && shown.every((t, i) => t === correctOrder[i]); k++) shown = r.shuffle(correctOrder);
  const order = correctOrder.map((t) => shown.indexOf(t));
  return { answer: { kind: 'order', items: shown, order, ...o } };
}

/** なかま分け。pairs は [ことば, かごの添字] */
export function st(r: Rng, bins: readonly string[], pairs: readonly [string, number][]): Part {
  const sh = r.shuffle(pairs);
  return { answer: { kind: 'sort', bins: [...bins], items: sh.map((p) => p[0]), correct: sh.map((p) => p[1]) } };
}

/** 式の□にカードを入れる（正しい入れ方は全部しらべて answers を作る。作れなければ作りなおし） */
export function slotsEq(r: Rng, template: string, cards: readonly string[], shuffle = true): Part {
  const cs = shuffle ? r.shuffle(cards) : [...cards];
  const ans = answersFromEq(template, cs);
  if (!ans) return again();
  return { answer: { kind: 'slots', template, cards: cs, answers: ans, check: 'answers' } };
}
/** 「いちばん大きく／小さく／Nに近く」になるようにカードを入れる */
export function slotsBest(r: Rng, template: string, cards: readonly string[], customId: string): Part {
  return { answer: { kind: 'slots', template, cards: r.shuffle(cards), answers: Array.from({ length: (template.match(/□/g) ?? []).length }, () => [0]), check: 'custom', customId } };
}
/** 答えが決まっているカード入れ（数列のつづきなど）。correct は □ の順に入れるカードの文字 */
export function slotsFixed(r: Rng, template: string, cards: readonly string[], correct: readonly string[]): Part {
  const cs = r.shuffle(cards);
  const used = new Set<number>();
  const answers = correct.map((t) => {
    const idx = cs.map((c, i) => (c === t ? i : -1)).filter((i) => i >= 0 && !used.has(i));
    if (idx.length === 0) return again();
    used.add(idx[0]!);
    return cs.map((c, i) => (c === t ? i : -1)).filter((i) => i >= 0);
  });
  return { answer: { kind: 'slots', template, cards: cs, answers, check: 'answers' } };
}

import { answersFromEquation } from '../../lib/slots';
function answersFromEq(template: string, cards: readonly string[]): number[][] | null {
  return answersFromEquation(template, cards);
}

/** 整数のけた数 */
export const digitsOf = (n: number): number[] => String(Math.abs(n)).split('').map(Number);
export const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
export const range = (a: number, b: number): number[] => Array.from({ length: b - a + 1 }, (_, i) => a + i);
