/**
 * 練習の流れ（きょうの5問・エリアを めぐる の「自分で5問」が つかう）：
 * 知るカード（新しい未習スキルのとき）→ 問題 → … → おわり。1問ごとに記録し、理科で はじめての 正解は コレクションに 入る。
 */
import React, { useMemo, useState } from 'react';
import { ForgettingChip } from 'learning-app-kit/react';
import type { Item } from '../../content/types';
import { SKILL_BY_ID } from '../../content/skills';
import { cardOf, pickItem, type Lv } from '../../lib/picker';
import { randomRng } from '../../lib/rng';
import { recordItem } from '../../lib/record';
import { useProfileStore } from '../../store/profileStore';
import type { ModuleId } from '../../store/progressStore';
import { QuestionRound } from '../round/QuestionRound';
import { KnowCardView } from './KnowCardView';
import { Sparkles } from 'lucide-react';

export interface Step { skillId: string; level: Lv; /** 新しいスキルで 未習なら 先に 知るカードを 見せる */ cardFirst?: boolean; chip?: 'forgetting' | 'weak'; hint?: string; item?: Item }

export const subjectOf = (skillId: string): 'math' | 'sci' => SKILL_BY_ID[skillId]?.subject ?? 'math';

export const Run: React.FC<{
  steps: Step[];
  moduleId: ModuleId;
  onItem?: (item: Item, correct: boolean) => void;
  onEnd: () => void;
  endLabel?: string;
}> = ({ steps, moduleId, onItem, onEnd, endLabel = 'ここまで' }) => {
  const [i, setI] = useState(0);
  const [cardSeen, setCardSeen] = useState(false);
  const [gained, setGained] = useState<string | null>(null);
  const rng = useMemo(() => randomRng(), []);
  const markKnow = useProfileStore((s) => s.markKnow);
  const step = steps[i];
  const item = useMemo(() => (step ? (step.item ?? pickItem(step.skillId, step.level, rng)) : null), [i]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!step || !item) return <>{endLabel && null}</>;
  const accent = subjectOf(step.skillId);
  const card = cardOf(step.skillId);
  const skill = SKILL_BY_ID[step.skillId]!;

  if (step.cardFirst && card && !cardSeen) {
    return <KnowCardView card={card} accent={accent} onDone={() => { markKnow(step.skillId); setCardSeen(true); }} />;
  }
  const kicker = (
    <span className="inline-flex items-center gap-2 flex-wrap">
      <span>{i + 1} / {steps.length}</span><span>·</span><span>{accent === 'sci' ? '理科' : '算数'}：{skill.label}</span>
      {step.chip && <ForgettingChip kind={step.chip} />}
    </span>
  );
  const last = i === steps.length - 1;
  return (
    <QuestionRound key={i} item={item} accent={accent} kicker={kicker} hint={step.hint} canHint nextLabel={last ? endLabel : 'つぎへ'}
      extra={gained === item.id ? <div className="rounded-3xl bg-sci-soft border-2 border-sci/40 p-3 font-black text-sci flex items-center gap-2"><Sparkles size={20} /> コレクションに カードが 1まい 入ったよ！</div> : undefined}
      onResult={(r) => { const got = recordItem(moduleId, item, r); if (got) setGained(item.id); onItem?.(item, r.correct); }}
      onNext={() => { if (last) onEnd(); else { setI(i + 1); setCardSeen(false); setGained(null); } }} />
  );
};
