/**
 * がくしゅうの きろく の 分析。くらべる相手は いつも「前の自分」。学級の ほかの子とは くらべない。
 * 数が少ないうちは 出さない（3問中1問の「33%」は 実力ではなく ぐうぜん）。
 */
import { SKILLS, SKILL_BY_ID } from '../content/skills';
import type { Cog } from '../content/types';
import type { Answer1 } from '../store/answerStore';
import type { SkillMastery } from '../store/progressStore';

export interface Stat { n: number; ok: number }
/** これより 少ない問題数では 力の 長さを 出さない */
export const MIN_STAT = 5;
const rate = (s: Stat) => (s.n ? s.ok / s.n : 0);
/** ヒントを 見て できた（△）は はんぶん */
const tally = (list: readonly Answer1[]): Stat => ({ n: list.length, ok: list.reduce((a, x) => a + (x.h ? x.c / 2 : x.c), 0) });

/** 10問 やると 何問 できるか（少ないときは null） */
export const outOf10 = (s: Stat): number | null => (s.n < MIN_STAT ? null : Math.round(rate(s) * 10));

/** 分野ごと：さいきん 30問 */
export const moduleStat = (a: readonly Answer1[], module: string): Stat => tally(a.filter((x) => SKILL_BY_ID[x.s]?.module === module).slice(-30));
/** 知る・使う・考える：さいきん 40問 */
export const cogStat = (a: readonly Answer1[], subject: 'math' | 'sci', g: Cog): Stat => tally(a.filter((x) => x.g === g && SKILL_BY_ID[x.s]?.subject === subject).slice(-40));

/** スキルごと：さいきん 10問。1問ごとの記録が まだ無い 前からの 子は、progressStore の 合計を 使う */
export function skillStat(a: readonly Answer1[], mastery: Record<string, SkillMastery>, id: string): Stat {
  const s = tally(a.filter((x) => x.s === id).slice(-10));
  const m = mastery[id];
  return s.n >= 3 || !m ? s : { n: m.attempts, ok: m.corrects };
}

export interface Pick1 { skillId: string; stat: Stat }
const all = (a: readonly Answer1[], m: Record<string, SkillMastery>): Pick1[] => SKILLS.map((s) => ({ skillId: s.id, stat: skillStat(a, m, s.id) }));

/** とくいな わざ：4問以上で 8割以上 */
export const strengths = (a: readonly Answer1[], m: Record<string, SkillMastery>, n = 3) =>
  all(a, m).filter((p) => p.stat.n >= 4 && rate(p.stat) >= 0.8).sort((x, y) => rate(y.stat) - rate(x.stat) || y.stat.n - x.stat.n).slice(0, n);

/** ねらうと のびる わざ：3問以上で 6割以下（できた割合が 低い順） */
export const targets = (a: readonly Answer1[], m: Record<string, SkillMastery>, n = 3, subject?: 'math' | 'sci') =>
  all(a, m).filter((p) => p.stat.n >= 3 && rate(p.stat) <= 0.6 && (!subject || SKILL_BY_ID[p.skillId]?.subject === subject)).sort((x, y) => rate(x.stat) - rate(y.stat) || y.stat.n - x.stat.n).slice(0, n);

/** のびている 分野：10問以上で、まえの 半分より さいきんの 半分が 2割以上 よい（同じくらいの 難しさか それより上の ときだけ） */
export function growing(a: readonly Answer1[]): { module: string; before: number; after: number }[] {
  const mods = [...new Set(SKILLS.map((s) => s.module))];
  const lv = (l: readonly Answer1[]) => l.reduce((x, y) => x + y.l, 0) / l.length;
  return mods.flatMap((module) => {
    const list = a.filter((x) => SKILL_BY_ID[x.s]?.module === module).slice(-20);
    if (list.length < 10) return [];
    const h = Math.floor(list.length / 2), p = list.slice(0, h), q = list.slice(-h);
    const before = rate(tally(p)), after = rate(tally(q));
    return after - before >= 0.2 && lv(q) >= lv(p) - 0.25 ? [{ module, before: Math.round(before * 10), after: Math.round(after * 10) }] : [];
  }).sort((x, y) => y.after - y.before - (x.after - x.before));
}

const mondayOf = (now: number) => { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };
/** 今週から さかのぼって n週ぶん（古い順）。start は 月曜 */
export function weeks(a: readonly Answer1[], n = 6, now = Date.now()): { start: Date; stat: Stat }[] {
  const mon = mondayOf(now);
  return Array.from({ length: n }, (_, i) => {
    const start = new Date(mon); start.setDate(start.getDate() - (n - 1 - i) * 7);
    const end = new Date(start); end.setDate(end.getDate() + 7);
    return { start, stat: tally(a.filter((x) => x.t >= start.getTime() && x.t < end.getTime())) };
  });
}
