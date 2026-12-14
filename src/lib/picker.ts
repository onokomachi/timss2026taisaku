/**
 * つぎの問題をえらぶ。スキルの状態（kit の review スケジューラ：Leitner 1・3・7・14・30日）から
 * 「わすれかけ」「まだ」「新しい」をえらび、算数と理科・分野をまぜる。
 */
import { getDueSkills, isMastered, type ReviewState } from 'learning-app-kit/review';
import type { Item, KnowCard, WorkedExample } from '../content/types';
import { SKILLS, SKILL_BY_ID } from '../content/skills';
import { generateMath } from '../content/math';
import { MATH_CARDS, MATH_EXAMPLES } from '../content/math/cards';
import { SCI_ITEMS, SCI_CARDS, SCI_EXAMPLES } from '../content/sci';
import type { Rng } from './rng';
import type { SkillMastery } from '../store/progressStore';

export type Lv = 1 | 2 | 3;
export const isMathSkill = (id: string) => SKILL_BY_ID[id]?.subject === 'math';
export const cardOf = (skillId: string): KnowCard | undefined => (isMathSkill(skillId) ? MATH_CARDS : SCI_CARDS).find((c) => c.skillId === skillId);
export const exampleOf = (skillId: string): WorkedExample | undefined => (isMathSkill(skillId) ? MATH_EXAMPLES : SCI_EXAMPLES).find((c) => c.skillId === skillId);

/** 連続ノーミスの数から 難しさ（level）を決める */
export function levelFor(m: SkillMastery | undefined): Lv {
  const s = Math.min(m?.perfectStreak ?? 0, 5);
  if (!m || m.attempts === 0) return 1;
  return s >= 4 ? 3 : s >= 2 ? 2 : 1;
}

const history: Record<string, string[]> = {};
/** 理科は問題が決まった数しかないので、さいきん出した問題をさけてえらぶ */
export function pickItem(skillId: string, level: Lv, rng: Rng): Item {
  if (isMathSkill(skillId)) return generateMath(skillId, level, rng);
  const all = SCI_ITEMS.filter((i) => i.skillId === skillId);
  if (all.length === 0) throw new Error(`問題が無い: ${skillId}`);
  const seen = (history[skillId] ??= []);
  let pool = all.filter((i) => !seen.includes(i.id));
  if (pool.length === 0) { seen.length = 0; pool = all; }
  const best = Math.min(...pool.map((i) => Math.abs(i.level - level)));
  const near = pool.filter((i) => Math.abs(i.level - level) === best);
  const it = rng.pick(near);
  seen.push(it.id);
  if (seen.length > Math.max(2, all.length - 2)) seen.shift();
  return it;
}

export type SlotKind = 'forgetting' | 'weak' | 'new';
export interface Picked { skillId: string; kind: SlotKind; level: Lv }

export interface PickState {
  mastery: Record<string, SkillMastery>;
  review: Record<string, ReviewState>;
  /** 学級ポータルから読めた「わすれかけ」の skill_id（このアプリのぶん。読めなければ空） */
  serverDue?: readonly string[];
  now?: number;
}

const ALL = SKILLS.filter((s) => (isMathSkill(s.id) ? true : SCI_ITEMS.some((i) => i.skillId === s.id))).map((s) => s.id);

/** 復習の時期が来たスキル（期限超過の大きい順）。熟達ずみなら「わすれかけ」、まだなら「にがて」 */
export function dueSkills(st: PickState): { skillId: string; kind: 'forgetting' | 'weak' }[] {
  const local = getDueSkills(st.review, { now: st.now ?? Date.now() }).map((d) => d.skillId);
  const ids = [...new Set([...(st.serverDue ?? []), ...local])].filter((id) => ALL.includes(id));
  return ids.map((id) => ({ skillId: id, kind: isMastered(st.mastery[id] ? { attempts: st.mastery[id]!.attempts, corrects: st.mastery[id]!.corrects, perfectStreak: st.mastery[id]!.perfectStreak } : undefined) ? 'forgetting' : 'weak' }));
}

/** きょうの5問：わすれかけ2＋まだ2＋新しい1。算数と理科・分野をまぜる */
export function pickToday5(st: PickState, rng: Rng): Picked[] {
  const used = new Set<string>();
  const out: Picked[] = [];
  const lv = (id: string) => levelFor(st.mastery[id]);
  const due = dueSkills(st);
  const tried = ALL.filter((id) => (st.mastery[id]?.attempts ?? 0) > 0);
  const weak = tried.filter((id) => !isMastered(st.mastery[id] as never) && !due.some((d) => d.skillId === id));
  const fresh = ALL.filter((id) => (st.mastery[id]?.attempts ?? 0) === 0);
  const lastSubject = () => (out.length ? SKILL_BY_ID[out[out.length - 1]!.skillId]?.subject : undefined);
  /** さっきと ちがう 教科を先にえらぶ */
  const take = (cands: string[], kind: SlotKind, n: number) => {
    for (let k = 0; k < n; k++) {
      const free = cands.filter((id) => !used.has(id));
      if (free.length === 0) return;
      const other = free.filter((id) => SKILL_BY_ID[id]?.subject !== lastSubject());
      const pool = other.length ? other : free;
      // 同じ教科・分野にかたよらないよう、ランダムにえらぶ（due は先頭＝期限超過が大きいものを優先して上位3つから）
      const id = kind === 'new' || kind === 'weak' ? rng.pick(pool) : rng.pick(pool.slice(0, 3));
      used.add(id);
      out.push({ skillId: id, kind, level: kind === 'new' ? 1 : lv(id) });
    }
  };
  take(due.filter((d) => d.kind === 'forgetting').map((d) => d.skillId), 'forgetting', 2);
  if (out.length < 2) take(due.filter((d) => d.kind === 'weak').map((d) => d.skillId), 'weak', 2 - out.length);
  take([...due.filter((d) => d.kind === 'weak').map((d) => d.skillId), ...weak], 'weak', 4 - out.length);
  take(fresh, 'new', 5 - out.length);
  // たりないぶんは 新しい→ほかの練習ずみの順に うめる
  if (out.length < 5) take(fresh, 'new', 5 - out.length);
  if (out.length < 5) take(tried, 'weak', 5 - out.length);
  if (out.length < 5) take(ALL, 'new', 5 - out.length);
  // 並び：新しい問題は さいごに（知るカード→問題で 区切りに なる）
  return [...out.filter((o) => o.kind !== 'new'), ...out.filter((o) => o.kind === 'new')];
}

// ---------------- 本番もぎ ----------------
const MATH_SKILLS = SKILLS.filter((s) => s.subject === 'math').map((s) => s.id);
const SCI_DOMAIN: Record<string, 'life' | 'phys' | 'earth'> = { bl: 'life', bc: 'life', bh: 'life', pm: 'phys', pe: 'phys', pf: 'phys', es: 'earth', ss: 'earth' };
const SCI_DOMAIN_W = { life: 45, phys: 35, earth: 20 } as const;

function weightedDistinct(pool: string[], n: number, w: (id: string) => number, rng: Rng): string[] {
  const out: string[] = [];
  const left = [...pool];
  while (out.length < n && left.length > 0) {
    const total = left.reduce((s, id) => s + w(id), 0);
    let x = rng.next() * total;
    let idx = 0;
    for (let i = 0; i < left.length; i++) { x -= w(left[i]!); if (x <= 0) { idx = i; break; } }
    out.push(left.splice(idx, 1)[0]!);
    if (left.length === 0 && out.length < n) left.push(...pool.filter((id) => !out.slice(-pool.length).includes(id)));
  }
  return out;
}

/** 本番もぎの1ブロック（約12問）。内容領域の割合・cog（知識40・応用40・推論20）を枠組みに近づける */
export function buildMockBlock(subject: 'math' | 'sci', rng: Rng, n = 12): Item[] {
  const sciSkills = ALL.filter((id) => SKILL_BY_ID[id]?.subject === 'sci');
  const skills = subject === 'math'
    ? weightedDistinct(MATH_SKILLS, n, () => 1, rng)
    : weightedDistinct(sciSkills, n, (id) => SCI_DOMAIN_W[SCI_DOMAIN[SKILL_BY_ID[id]!.module]!] / sciSkills.filter((x) => SCI_DOMAIN[SKILL_BY_ID[x]!.module] === SCI_DOMAIN[SKILL_BY_ID[id]!.module]).length, rng);
  const cogs: ('K' | 'A' | 'R')[] = rng.shuffle(Array.from({ length: n }, (_, i) => (i < Math.round(n * 0.4) ? 'K' : i < Math.round(n * 0.8) ? 'A' : 'R')));
  const items: Item[] = [];
  skills.forEach((id, i) => {
    const level = rng.pick<Lv>([1, 2, 2, 2, 3]);
    let best: Item | null = null;
    for (let k = 0; k < 14; k++) {
      const it = pickItem(id, level, rng);
      if (!best) best = it;
      if (it.cog === cogs[i]) { best = it; break; }
    }
    items.push(best!);
  });
  // 同じスキルが続かないように ならべる（もともと重ならない）。順番は 領域ごとに ばらけるよう シャッフル
  return rng.shuffle(items);
}
