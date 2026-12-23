/**
 * 「先どり」の しるし：日本の 小4では まだ 習わない 内容が 入る 問題（TIMSS 2027 の 小4の 枠組みには 入っている）。
 * 学年は 小学校・中学校 学習指導要領（平成29年告示）で 確かめた もの。根拠と 学年の 表は docs/CONTENT-CHECK.md。
 * 練習の 画面で「小5で 習う（先どり）」と 出す。できなくて あたりまえ と 分かるように する ため（本番もぎには 出さない）。
 */
import type { Item } from './types';
import { SKILL_BY_ID } from './skills';

/** 算数：'<skillId>.<型の名前>' → いつ 習うか */
export const AHEAD_MATH: Record<string, string> = {
  'wn-props.nazo': '小5', 'wn-props.parity': '小5', 'wn-props.parsort': '小5', 'wn-props.parity-reason': '小5',
  'wn-props.multiple': '小5', 'wn-props.divisors': '小5', 'wn-props.divcount': '小5',
  'wn-combine.cond': '小5', 'wn-combine.multi': '小5',
  'fd-fraction.cmp': '小5', 'fd-fraction.cmpR': '小5', 'fd-fraction.order': '小5', 'fd-fraction.sort': '小5',
  'fd-decimal.tofrac': '小5', 'fd-decimal.same-pair': '小5',
  'ms-area.cubes': '小5', 'ms-area.vol': '小5',
  'gm-shapes.symmulti': '小6', 'gm-shapes.axes': '小6', 'gm-shapes.point': '小6', 'gm-shapes.symlen': '小6', 'gm-shapes.symq': '小6', 'gm-shapes.rhombus': '小6',
  'gm-solids.curved': '小5・中1', 'gm-solids.sort': '小5・中1', 'gm-solids.name': '小5・中1', 'gm-solids.view': '小5・中1', 'gm-solids.netpick': '小5',
  'dt-read.pie': '小5', 'dt-read.piemax': '小5', 'dt-compare.pie2bar': '小5', 'dt-compare.suit': '小5', 'dt-compare.reason': '小5',
};

/** 先どりの ことば。習っている 内容なら null */
export function aheadLabel(item: Item): string | null {
  const s = SKILL_BY_ID[item.skillId];
  if (!s) return null;
  if (s.subject === 'math') { const g = AHEAD_MATH[item.id.split('.').slice(0, 2).join('.')]; return g ? `${g}で 習う（先どり）` : null; }
  return s.jp === 'later' ? 'まだ 習っていない ことも（先どり）' : null;
}
