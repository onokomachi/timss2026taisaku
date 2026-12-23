/** 1問の結果を 記録に 残す。送るのは スキルの名前・できたか・まちがいの型だけ（問題の数字や 答えの値は 送らない） */
import type { Item } from '../content/types';
import { SKILL_BY_ID } from '../content/skills';
import { useProgressStore, type ModuleId } from '../store/progressStore';
import { useProfileStore } from '../store/profileStore';
import { useAnswerStore } from '../store/answerStore';
import { missLabel } from './missTypes';

export interface ItemResult { correct: boolean; miss?: string; missAnswer?: string; /** ヒントを 見て 正解した（△） */ helped?: boolean }

/** 理科の問題に 初めて 正解したら、そのスキルの ずかんカードを 1まい 手に入れる。新しく 入ったら true */
export function recordItem(moduleId: ModuleId, item: Item, r: ItemResult): boolean {
  const skill = SKILL_BY_ID[item.skillId];
  // △：端末では「はんぶん」。ポータルへは「1回で 助けなしに できた」では ないので correct:false で 送る（送る 形は 同じ）
  const helped = r.correct && !!r.helped;
  const alone = r.correct && !helped;
  useAnswerStore.getState().add({ s: item.skillId, l: item.level, g: item.cog, c: r.correct ? 1 : 0, ...(helped ? { h: 1 as const } : {}) });
  useProgressStore.getState().recordResult({
    moduleId,
    skillId: item.skillId,
    label: skill?.label ?? item.skillId,
    correct: alone,
    mistakes: alone ? 0 : 1,
    ...(helped ? { missType: missLabel('hint-used'), helped: true } : {
      ...(r.miss ? { missType: missLabel(r.miss) } : {}),
      ...(r.missAnswer ? { missAnswer: r.missAnswer } : {}),
    }),
  });
  if (r.correct && skill?.subject === 'sci') return useProfileStore.getState().addCard(item.skillId);
  return false;
}

/** 本番もぎ・たんけん課題のまとめ（mock-math など）。items は スキルごとの ○× */
export function recordSet(moduleId: ModuleId, skillId: string, label: string, items: { s: string; c: boolean }[]) {
  const ok = items.length > 0 && items.every((x) => x.c);
  useProgressStore.getState().recordResult({
    moduleId, skillId, label, correct: ok,
    mistakes: items.filter((x) => !x.c).length,
    detail: { items: items.map((x) => ({ s: x.s, c: x.c ? 1 : 0 })) },
  });
}
