/**
 * 問題1つの性質の検査（ジェネレーターの作りなおし判定と、npm run verify が同じ関数を使う）。
 * 返す文のうち「~」ではじまるものは「たまたま重なっただけ」の軽いもの（作りなおせば直る）。それ以外は作りの不具合。
 */
import type { Item } from './types';
import { FIG_NAMES } from './figNames';
import { MISS } from '../lib/missTypes';
import { checkEquation } from '../lib/expr';
import { bestValues, fillTemplate, slotCount, oneSolution, type SlotsAnswer } from '../lib/slots';
import { correctResp, judge } from '../lib/grade';

const uniq = (xs: readonly string[]) => new Set(xs).size === xs.length;
const isPerm = (a: readonly number[], n: number) => a.length === n && [...a].sort((x, y) => x - y).every((x, i) => x === i);

/** 1スキルぶんの算数の問題ごとの最大長（mm）・画面の定規の大きさ（rulerGeom） */
export const RULER_VIEW = { w: 720, h: 480, pxPerMm: 4 } as const;
export function rulerFits(lengthMm: number, angleDeg: number): boolean {
  const L = lengthMm * RULER_VIEW.pxPerMm;
  const rad = (angleDeg * Math.PI) / 180;
  return Math.abs(Math.cos(rad)) * L / 2 <= RULER_VIEW.w / 2 - 40 && Math.abs(Math.sin(rad)) * L / 2 <= RULER_VIEW.h / 2 - 90;
}

function numbersIn(text: string): number[] {
  const t = text.replace(/(\d),(?=\d{3})/g, '$1');
  return (t.match(/\d+(\.\d+)?/g) ?? []).map(Number);
}

export function validateItem(item: Item, strictMiss = true): string[] {
  const e: string[] = [];
  const a = item.answer;
  if (!item.stem.trim()) e.push('stem が空');
  if (!item.explain.trim()) e.push('explain が空');
  if (!['K', 'A', 'R'].includes(item.cog)) e.push('cog が不正');
  if (![1, 2, 3].includes(item.level)) e.push('level が不正');
  if (item.figure?.type === 'svg' && !(FIG_NAMES as readonly string[]).includes(item.figure.name)) e.push(`図の名前が未登録: ${item.figure.name}`);

  switch (a.kind) {
    case 'choice':
      if (a.choices.length < 2 || a.choices.length > 6) e.push('選択肢の数が2〜6でない');
      if (!uniq(a.choices)) e.push('~選択肢が重複');
      if (a.choices.some((c) => !c.trim())) e.push('空の選択肢');
      if (!(a.correct >= 0 && a.correct < a.choices.length)) e.push('correct が範囲外');
      break;
    case 'multi':
      if (a.choices.length < 4 || a.choices.length > 7) e.push('選択肢の数が4〜7でない');
      if (!uniq(a.choices)) e.push('~選択肢が重複');
      if (a.correct.length < 2) e.push('multi の正解が2つ未満');
      if (!uniq(a.correct.map(String)) || a.correct.some((c) => !(c >= 0 && c < a.choices.length))) e.push('multi の correct が不正');
      if (a.correct.length >= a.choices.length) e.push('multi が全部正解');
      break;
    case 'number': {
      if (!Number.isFinite(a.correct)) e.push('number の答えが数でない');
      else {
        const places = (String(a.correct).split('.')[1] ?? '').length;
        if (!a.decimal && !Number.isInteger(a.correct)) e.push('小数なのに decimal でない');
        if (places > 2) e.push('小数が3けた以上');
        if (a.correct < 0) e.push('number の答えが負');
        if (numbersIn(item.stem).some((n) => Math.abs(n - a.correct) < 1e-9)) e.push('~答えが問題文に書かれている');
      }
      break;
    }
    case 'slots': {
      const n = slotCount(a.template);
      if (n < 1) e.push('slots に □ が無い');
      if (a.cards.length < n) e.push('カードが □ より少ない');
      if (a.answers.length !== n) e.push('answers の数が □ とちがう');
      if (a.answers.some((c) => c.length === 0 || c.some((x) => !(x >= 0 && x < a.cards.length)))) e.push('answers の添字が不正');
      if (a.check === 'custom') {
        if (!a.customId) e.push('customId が無い');
        else {
          const best = bestValues(a as SlotsAnswer);
          if (best.length === 0) e.push('custom：正しい入れ方が無い');
          if (best.length > 1) e.push('~custom：いちばんよい値が2つ以上');
        }
      } else {
        const sol = oneSolution(a as SlotsAnswer);
        if (!sol) e.push('answers から入れ方が作れない');
        else {
          const filled = fillTemplate(a.template, sol.map((c) => a.cards[c]!));
          if (/[＝=]/.test(a.template) && !checkEquation(filled)) e.push(`式が成り立たない: ${filled}`);
        }
      }
      break;
    }
    case 'order':
      if (a.items.length < 3) e.push('order は3つ以上');
      if (!uniq(a.items)) e.push('~order の項目が重複');
      if (!isPerm(a.order, a.items.length)) e.push('order が順列でない');
      else if (a.order.every((x, i) => x === i)) e.push('~order が最初から正しい並び');
      break;
    case 'sort':
      if (a.bins.length < 2) e.push('かごが2つ未満');
      if (!uniq(a.items)) e.push('~sort の項目が重複');
      if (a.correct.length !== a.items.length || a.correct.some((c) => !(c >= 0 && c < a.bins.length))) e.push('sort の correct が範囲外');
      else if (a.bins.some((_, b) => !a.correct.includes(b))) e.push('~空のかごがある');
      break;
    case 'ruler':
      if (!Number.isInteger(a.lengthMm) || a.lengthMm < 10 || a.lengthMm > 100) e.push('ruler の長さが 10〜100mm でない');
      if (!rulerFits(a.lengthMm, a.angleDeg)) e.push('ruler の線分が図に収まらない');
      if (!(a.tolerance >= 0 && a.tolerance <= 2)) e.push('tolerance が不正');
      if (a.unit === 'cm' && a.lengthMm % 5 !== 0 && a.lengthMm % 1 !== 0) e.push('cm のときの長さが不正');
      break;
    case 'graph': {
      const n = a.labels.length;
      if (a.values.length !== n || a.target.length !== n) e.push('graph の長さがそろっていない');
      else {
        if (!a.values.some((v) => v === null)) e.push('graph にのばす棒が無い');
        a.values.forEach((v, i) => { if (v !== null && v !== a.target[i]) e.push('graph：決まっている棒の target がちがう'); });
        if (a.target.some((t) => t % a.step !== 0 || t > a.max || t < 0)) e.push('graph の target が step の倍数でない／max をこえる');
        if (a.max % a.step !== 0) e.push('graph の max が step の倍数でない');
        a.values.forEach((v, i) => { if (v === null && a.target[i] === 0) e.push('graph：のばす先が 0'); });
      }
      break;
    }
  }

  // 正しい答えが正解になる
  try {
    if (!judge(a, correctResp(a))) e.push('正しい答えが正解にならない');
  } catch (x) { e.push(`採点で例外: ${(x as Error).message}`); }

  // 診断
  for (const d of item.diagnose ?? []) {
    if (strictMiss ? !(d.miss in MISS) : !d.miss) e.push(`MISS に無い名前: ${d.miss}`);
    if (!d.hint.trim()) e.push('診断の hint が空');
    if (a.kind === 'choice' && d.when !== 'any') {
      if (!/^\d+$/.test(d.when) || Number(d.when) >= a.choices.length) e.push('診断の when が選択肢の添字でない');
      else if (Number(d.when) === a.correct) e.push('診断が正答で発火する');
    } else if (a.kind === 'multi' && d.when !== 'any') {
      if (d.when !== 'missing' && d.when !== 'extra') {
        if (!/^\d+$/.test(d.when) || Number(d.when) >= a.choices.length) e.push('診断の when が選択肢の添字でない');
        else if (a.correct.includes(Number(d.when))) e.push('診断が正答で発火する');
      }
    } else if (a.kind === 'number' && d.when !== 'any') {
      if (!Number.isFinite(Number(d.when))) e.push('診断の when が数でない');
      else if (Math.abs(Number(d.when) - a.correct) < 1e-9) e.push('診断が正答で発火する');
    } else if (a.kind === 'ruler' && d.when !== 'any') {
      if (!/^plus:-?\d+$/.test(d.when) && d.when !== 'unit') e.push('ruler の診断の when が不正');
      if (d.when === 'plus:0') e.push('診断が正答で発火する');
    } else if (!['choice', 'multi', 'number', 'ruler'].includes(a.kind) && d.when !== 'any') {
      e.push("この答え方の診断の when は 'any'");
    }
  }

  // 推論の2段目
  if (item.reason) {
    const r = item.reason;
    if (a.kind !== 'choice' && a.kind !== 'number' && a.kind !== 'multi') e.push('reason は choice・multi・number のあとだけ');
    if (!uniq(r.choices)) e.push('~理由の選択肢が重複');
    if (r.choices.length < 3 || !(r.correct >= 0 && r.correct < r.choices.length)) e.push('reason の correct が範囲外');
  }
  return e;
}
