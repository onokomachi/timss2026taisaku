/**
 * 世界の中の「めやす」：本番もぎの結果から、TIMSS の ものさし（400・475・550・625）の どのあたりかを 見つもる。
 *
 * 正式な TIMSS の点数では ない。このアプリの問題は 本番で 難しさを 調整していないので、level 1・2・3 の難しさを 440・520・600 と「仮に」置いている。
 * だから 画面には 点数・順位を 出さない。出すのは「ステージ」と「歩」（1歩＝25点ぶん）と「ゆれの はば」だけ。
 * 計算：正解の確率 = c + (1-c)/(1+exp(-(θ-b)/D))、はじめの見こみ＝平均500・標準偏差100（TIMSS の ものさしの作り）で、θ の 事後平均と 標準偏差を 出す。
 */
import { STAGES, WORLD_COUNTRIES, type Subject } from '../content/world';

export interface MockAnswer { l: 1 | 2 | 3; c: 0 | 1 }

const B = { 1: 440, 2: 520, 3: 600 } as const;
const D = 59; // 標準偏差100の ものさしで かたむき1（1.7×）
const GUESS = 0.12;
/** これより 答えが 少ないときは めやすを 出さない */
export const MIN_ITEMS = 10;

export const FLOOR = 325;
export const STEP = 25;
/** 道の マスの数：325〜700 を 25ずつ（ステージ1の手前3・1・2・3 が 3つずつ・ステージ4 が 3つ） */
export const ROAD_STEPS = 15;

export interface WorldPos {
  /** とどいている ステージ（0＝ステージ1の 手前） */
  stage: 0 | 1 | 2 | 3 | 4;
  /** 道の どのマスか（0〜14） */
  step: number;
  /** ゆれの はば（マスの 番号） */
  low: number;
  high: number;
  /** つぎの ステージまで あと 何歩（ステージ4なら null） */
  toNext: number | null;
  items: number;
}

const stepOf = (x: number) => Math.max(0, Math.min(ROAD_STEPS - 1, Math.floor((x - FLOOR) / STEP)));

export function estimate(items: readonly MockAnswer[]): { mean: number; sd: number } | null {
  if (items.length < MIN_ITEMS) return null;
  const xs: number[] = [], logs: number[] = [];
  for (let x = 200; x <= 800; x += 5) {
    let lp = -((x - 500) ** 2) / (2 * 100 ** 2);
    for (const it of items) {
      const p = GUESS + (1 - GUESS) / (1 + Math.exp(-(x - B[it.l]) / D));
      lp += Math.log(it.c ? p : 1 - p);
    }
    xs.push(x); logs.push(lp);
  }
  const top = Math.max(...logs);
  const w = logs.map((v) => Math.exp(v - top));
  const sum = w.reduce((a, b) => a + b, 0);
  const mean = xs.reduce((a, x, i) => a + x * w[i]!, 0) / sum;
  const sd = Math.sqrt(xs.reduce((a, x, i) => a + (x - mean) ** 2 * w[i]!, 0) / sum);
  return { mean, sd };
}

export function positionOf(items: readonly MockAnswer[]): WorldPos | null {
  const e = estimate(items);
  if (!e) return null;
  const step = stepOf(e.mean);
  const stage = Math.min(4, Math.floor(step / 3)) as WorldPos['stage'];
  return { stage, step, low: stepOf(e.mean - e.sd), high: stepOf(e.mean + e.sd), toNext: stage >= 4 ? null : (stage + 1) * 3 - step, items: items.length };
}

/** その国の 4年生 100人の うち、その ステージ（1〜4）に とどいた 人数 */
export function reached(countryId: string, subject: Subject, stage: number): number {
  const c = WORLD_COUNTRIES.find((x) => x.id === countryId);
  if (!c || stage < 1 || stage > STAGES.length) return 0;
  return c[subject][stage - 1]!;
}

/** その国の 平均が 道の どこか（0〜15 の 小数。マス n の まん中は n+0.5） */
export function countryAt(countryId: string, subject: Subject): number {
  const c = WORLD_COUNTRIES.find((x) => x.id === countryId)!;
  return Math.max(0, Math.min(ROAD_STEPS, (c.avg[subject === 'math' ? 0 : 1] - FLOOR) / STEP));
}
