/**
 * 答え方ごとの「いまの答え（Resp）」と、採点・診断・正しい答えの作り方。
 * 画面（components/answers）・性質テスト（scripts/verify-items.ts）が同じ関数を使う。React には依存しない。
 */
import type { Answer, Item } from '../content/types';
import { judgeSlots, oneSolution, slotCount, type SlotsAnswer } from './slots';

export type Resp =
  | { kind: 'choice'; i: number | null }
  | { kind: 'multi'; set: number[] }
  | { kind: 'number'; text: string }
  | { kind: 'slots'; placed: (number | null)[] }
  /** order: いまの並び。item の添字を上から（左から）順に */
  | { kind: 'order'; order: number[] }
  /** bin[i]: items[i] を入れたかごの添字（まだなら null） */
  | { kind: 'sort'; bin: (number | null)[] }
  | { kind: 'ruler'; text: string }
  | { kind: 'graph'; vals: number[] };

export function emptyResp(a: Answer): Resp {
  switch (a.kind) {
    case 'choice': return { kind: 'choice', i: null };
    case 'multi': return { kind: 'multi', set: [] };
    case 'number': return { kind: 'number', text: '' };
    case 'slots': return { kind: 'slots', placed: new Array(slotCount(a.template)).fill(null) };
    case 'order': return { kind: 'order', order: a.items.map((_, i) => i) };
    case 'sort': return { kind: 'sort', bin: a.items.map(() => null) };
    case 'ruler': return { kind: 'ruler', text: '' };
    case 'graph': return { kind: 'graph', vals: a.values.map((v) => v ?? 0) };
  }
}

/** 「こたえる」を押せる状態か */
export function hasAnswer(a: Answer, r: Resp): boolean {
  switch (a.kind) {
    case 'choice': return r.kind === 'choice' && r.i !== null;
    case 'multi': return r.kind === 'multi' && r.set.length > 0;
    case 'number': return r.kind === 'number' && /^\d+(\.\d*)?$/.test(r.text) && !r.text.endsWith('.');
    case 'slots': return r.kind === 'slots' && r.placed.every((x) => x !== null);
    case 'order': return r.kind === 'order';
    case 'sort': return r.kind === 'sort' && r.bin.every((x) => x !== null);
    case 'ruler': return r.kind === 'ruler' && /^\d+(\.\d*)?$/.test(r.text) && !r.text.endsWith('.');
    case 'graph': return r.kind === 'graph';
  }
}

/** 定規の答えを mm にする */
export function rulerMm(a: Extract<Answer, { kind: 'ruler' }>, text: string): number {
  const v = Number(text);
  return a.unit === 'cm' ? Math.round(v * 100) / 10 : v;
}

const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((x, i) => x === b[i]);

export function judge(a: Answer, r: Resp): boolean {
  switch (a.kind) {
    case 'choice': return r.kind === 'choice' && r.i === a.correct;
    case 'multi': return r.kind === 'multi' && same([...r.set].sort((x, y) => x - y), [...a.correct].sort((x, y) => x - y));
    case 'number': return r.kind === 'number' && Math.abs(Number(r.text) - a.correct) < 1e-9;
    case 'slots': return r.kind === 'slots' && judgeSlots(a, r.placed);
    case 'order': return r.kind === 'order' && same(r.order, a.order);
    case 'sort': return r.kind === 'sort' && same(r.bin.map((x) => x ?? -1), a.correct);
    case 'ruler': return r.kind === 'ruler' && Math.abs(rulerMm(a, r.text) - a.lengthMm) <= a.tolerance + 1e-9;
    case 'graph': return r.kind === 'graph' && same(r.vals, a.target);
  }
}

/** まちがいの診断。item.diagnose の最初に当てはまるもの（正解のときは null） */
export function matchDiag(item: Item, r: Resp): { miss: string; hint: string } | null {
  const a = item.answer;
  if (judge(a, r)) return null;
  for (const d of item.diagnose ?? []) {
    let hit = d.when === 'any';
    if (!hit) {
      switch (a.kind) {
        case 'choice': hit = r.kind === 'choice' && r.i !== null && d.when === String(r.i); break;
        case 'multi':
          if (r.kind === 'multi') {
            if (d.when === 'missing') hit = r.set.every((x) => a.correct.includes(x)) && r.set.length < a.correct.length;
            else if (d.when === 'extra') hit = r.set.some((x) => !a.correct.includes(x));
            else hit = r.set.includes(Number(d.when)) && !a.correct.includes(Number(d.when));
          }
          break;
        case 'number': hit = r.kind === 'number' && r.text !== '' && Number(d.when) === Number(r.text); break;
        case 'ruler':
          if (r.kind === 'ruler' && r.text !== '') {
            const mm = rulerMm(a, r.text);
            if (d.when.startsWith('plus:')) hit = Math.abs(mm - (a.lengthMm + Number(d.when.slice(5)))) <= a.tolerance + 1e-9;
            else if (d.when === 'unit') hit = Math.abs(Number(r.text) - (a.unit === 'cm' ? a.lengthMm : a.lengthMm / 10)) <= a.tolerance + 1e-9;
          }
          break;
        default: break;
      }
    }
    if (hit) return { miss: d.miss, hint: d.hint };
  }
  return null;
}

/** 正しい答え（検査・見直し画面用） */
export function correctResp(a: Answer): Resp {
  switch (a.kind) {
    case 'choice': return { kind: 'choice', i: a.correct };
    case 'multi': return { kind: 'multi', set: [...a.correct] };
    case 'number': return { kind: 'number', text: String(a.correct) };
    case 'slots': return { kind: 'slots', placed: oneSolution(a as SlotsAnswer) ?? [] };
    case 'order': return { kind: 'order', order: [...a.order] };
    case 'sort': return { kind: 'sort', bin: [...a.correct] };
    case 'ruler': return { kind: 'ruler', text: String(a.unit === 'cm' ? a.lengthMm / 10 : a.lengthMm) };
    case 'graph': return { kind: 'graph', vals: [...a.target] };
  }
}

/** 正しい答えの文（「正解は…」に出す） */
export function answerText(a: Answer): string {
  switch (a.kind) {
    case 'choice': return a.choices[a.correct]!;
    case 'multi': return a.correct.map((i) => a.choices[i]).join('・');
    case 'number': return `${a.correct}${a.unit ?? ''}`;
    case 'slots': {
      const p = oneSolution(a as SlotsAnswer);
      if (!p) return '';
      let i = 0;
      return a.template.replace(/□/g, () => a.cards[p[i++]!] ?? '□');
    }
    case 'order': return a.order.map((i) => a.items[i]).join(' → ');
    case 'sort': return a.bins.map((b, bi) => `${b}：${a.items.filter((_, i) => a.correct[i] === bi).join('、')}`).join(' ／ ');
    case 'ruler': return a.unit === 'cm' ? `${a.lengthMm / 10}cm（${a.lengthMm}mm）` : `${a.lengthMm}mm`;
    case 'graph': return a.labels.map((l, i) => `${l} ${a.target[i]}`).join('、');
  }
}

/** 記録に残す「子どもの答え」。数と記号だけ（kit が整える）。選ぶ問題は番号 */
export function respForRecord(a: Answer, r: Resp): string | undefined {
  switch (r.kind) {
    case 'choice': return r.i === null ? undefined : String(r.i + 1);
    case 'multi': return r.set.map((i) => i + 1).join(',');
    case 'number': case 'ruler': return r.text || undefined;
    case 'graph': return r.vals.join(',');
    default: return undefined;
  }
}
