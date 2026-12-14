/** ドラッグして入れる問題（slots）の決まりごと。採点・検査・自動作成が同じ関数を使う。 */
import type { Answer, Item } from '../content/types';
import { checkEquation, evalExpr } from './expr';

export type SlotsAnswer = Extract<Answer, { kind: 'slots' }>;

export const BOX = '□';
export function slotCount(template: string): number {
  return (template.match(/□/g) ?? []).length;
}
export function fillTemplate(template: string, vals: readonly string[]): string {
  let i = 0;
  return template.replace(/□/g, () => vals[i++] ?? '□');
}

/** n この□に、cards から重ならずに入れるすべての入れ方（カードの添字の並び） */
export function placements(nSlots: number, nCards: number): number[][] {
  const out: number[][] = [];
  const cur: number[] = [];
  const used = new Array<boolean>(nCards).fill(false);
  const go = () => {
    if (cur.length === nSlots) { out.push([...cur]); return; }
    for (let c = 0; c < nCards; c++) {
      if (used[c]) continue;
      used[c] = true; cur.push(c);
      go();
      cur.pop(); used[c] = false;
    }
  };
  go();
  return out;
}

/** customId の目的：'max'（いちばん大きく）・'min'（いちばん小さく）・'closest:N'（Nにいちばん近く） */
function score(customId: string, v: number): number {
  if (customId === 'max') return -v;
  if (customId === 'min') return v;
  if (customId.startsWith('closest:')) return Math.abs(v - Number(customId.slice(8)));
  return NaN;
}

/** custom の問題で「いちばんよい」値の集まり（式の値）。作れる入れ方が無ければ空 */
export function bestValues(a: SlotsAnswer): number[] {
  const id = a.customId ?? '';
  const n = slotCount(a.template);
  let best = Infinity;
  const vals = new Map<number, number>();
  for (const p of placements(n, a.cards.length)) {
    const v = evalExpr(fillTemplate(a.template, p.map((c) => a.cards[c]!)));
    if (v === null) continue;
    const sc = score(id, v);
    if (!Number.isFinite(sc)) continue;
    if (sc < best - 1e-9) { best = sc; vals.clear(); }
    if (Math.abs(sc - best) < 1e-9) vals.set(v, sc);
  }
  return [...vals.keys()];
}

/** 入れたカード（添字）を採点する。全部うまっていなければ false */
export function judgeSlots(a: SlotsAnswer, placed: readonly (number | null)[]): boolean {
  const n = slotCount(a.template);
  if (placed.length !== n || placed.some((x) => x === null)) return false;
  if (a.check === 'custom') {
    const v = evalExpr(fillTemplate(a.template, (placed as number[]).map((c) => a.cards[c]!)));
    if (v === null) return false;
    return bestValues(a).some((b) => Math.abs(b - v) < 1e-9);
  }
  return (placed as number[]).every((c, i) => a.answers[i]?.includes(c));
}

/** 正しい入れ方を1つ返す（検査・自動テスト用） */
export function oneSolution(a: SlotsAnswer): number[] | null {
  const n = slotCount(a.template);
  if (a.check === 'custom') {
    const goal = bestValues(a);
    for (const p of placements(n, a.cards.length)) {
      const v = evalExpr(fillTemplate(a.template, p.map((c) => a.cards[c]!)));
      if (v !== null && goal.some((g) => Math.abs(g - v) < 1e-9)) return p;
    }
    return null;
  }
  const out: number[] = [];
  const used = new Set<number>();
  for (let i = 0; i < n; i++) {
    const c = (a.answers[i] ?? []).find((x) => !used.has(x));
    if (c === undefined) return null;
    used.add(c); out.push(c);
  }
  return out;
}

/**
 * 式（＝を含む）のカードの入れ方を全部しらべて、正しい入れ方から answers を作る。
 * 正しい入れ方が1つもない／「□ごとの候補」で言いあらわせない（候補のくみあわせに正しくないものが混じる）ときは null。
 */
export function answersFromEquation(template: string, cards: readonly string[]): number[][] | null {
  const n = slotCount(template);
  const good = placements(n, cards.length).filter((p) => checkEquation(fillTemplate(template, p.map((c) => cards[c]!))));
  if (good.length === 0) return null;
  const answers: number[][] = Array.from({ length: n }, () => []);
  for (const p of good) p.forEach((c, i) => { if (!answers[i]!.includes(c)) answers[i]!.push(c); });
  // 候補のくみあわせ（重ならない）が、正しい入れ方と同じ数か
  const all = placements(n, cards.length).filter((p) => p.every((c, i) => answers[i]!.includes(c)));
  if (all.length !== good.length) return null;
  return answers;
}

export function slotItemOk(item: Item): boolean {
  return item.answer.kind === 'slots';
}
