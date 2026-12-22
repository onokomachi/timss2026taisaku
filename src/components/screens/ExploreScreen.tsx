/** へやを めぐる：スキルを1つえらぶ → 知るカード → 見本（手順を1つずつ）→ 半分見本（ヒント先出し）→ 自分で5問 */
import React, { useMemo, useState } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { isMastered } from 'learning-app-kit/review';
import { AppShell } from '../shared/AppShell';
import { AdaptiveBar } from '../shared/AdaptiveBar';
import { SKILLS, MATH_MODULES, SCI_MODULES, SKILL_BY_ID } from '../../content/skills';
import type { Item } from '../../content/types';
import { cardOf, exampleOf, pickItem, type Lv } from '../../lib/picker';
import { randomRng } from '../../lib/rng';
import { useAdaptive } from '../../lib/useAdaptive';
import { useProgressStore } from '../../store/progressStore';
import { useProfileStore } from '../../store/profileStore';
import { praiseClear } from '../../lib/praise';
import { playClear } from '../../lib/sound';
import { recordItem } from '../../lib/record';
import { QuestionRound } from '../round/QuestionRound';
import { KnowCardView } from './KnowCardView';
import { ExampleView } from './ExampleView';
import { Art } from '../ui/Art';
import { RichText } from '../figures/RichText';
import { ROOM_HOOKS } from '../../content/roomHooks';

type Phase = 'card' | 'example' | 'half' | 'own' | 'done';

const OwnFive: React.FC<{ skillId: string; onEnd: () => void }> = ({ skillId, onEnd }) => {
  const ad = useAdaptive<'1' | '2' | '3'>(['1', '2', '3'], () => skillId);
  const [n, setN] = useState(0);
  const rng = useMemo(() => randomRng(), []);
  const item = useMemo(() => pickItem(skillId, Number(ad.level) as Lv, rng), [n]); // eslint-disable-line react-hooks/exhaustive-deps
  const accent = SKILL_BY_ID[skillId]!.subject;
  const [gained, setGained] = useState(false);
  return (
    <div>
      <AdaptiveBar index={ad.index} total={ad.total} leveledUp={ad.leveledUp} onClearLevelUp={ad.clearLevelUp} />
      <QuestionRound key={n} item={item} accent={accent} kicker={`自分で ${n + 1} / 5`} nextLabel={n === 4 ? 'おわる' : 'つぎへ'}
        extra={gained ? <div className="rounded-2xl bg-sci-soft border-2 border-sci/40 p-3 font-black text-sci">コレクションに カードが 1まい 入ったよ！</div> : undefined}
        onResult={(r) => { setGained(recordItem('explore', item, r)); ad.onResult(r.correct); }}
        onNext={() => { if (n === 4) onEnd(); else { setN(n + 1); setGained(false); } }} />
    </div>
  );
};

const Run1: React.FC<{ skillId: string; onExit: () => void }> = ({ skillId, onExit }) => {
  const skill = SKILL_BY_ID[skillId]!;
  const card = cardOf(skillId), ex = exampleOf(skillId);
  const [phase, setPhase] = useState<Phase>(card ? 'card' : ex ? 'example' : 'half');
  const markKnow = useProfileStore((s) => s.markKnow);
  const rng = useMemo(() => randomRng(), []);
  const half = useMemo<Item>(() => pickItem(skillId, 1, rng), [skillId, rng]);
  const hint = ex ? `見本の やり方は…「${ex.steps.slice(0, -1).join(' → ') || ex.steps[0]}」。さいごの 1つは 自分で！` : undefined;
  const accent = skill.subject;
  return (
    <AppShell title={skill.label} subtitle={phase === 'half' ? '半分 見本（ヒントを 見て やってみよう）' : phase === 'own' ? '自分で 5問' : 'へやを めぐる'} onBack={onExit}>
      <div className="h-full overflow-y-auto">
        {phase === 'card' && card && <KnowCardView card={card} accent={accent} onDone={() => { markKnow(skillId); setPhase(ex ? 'example' : 'half'); }} doneLabel="よんだ！ 見本へ" />}
        {phase === 'example' && ex && <ExampleView ex={ex} accent={accent} onDone={() => setPhase('half')} />}
        {phase === 'half' && <QuestionRound item={half} accent={accent} hint={hint} kicker="半分 見本：いっしょに やってみよう" nextLabel="自分で 5問へ"
          onResult={(r) => { recordItem('explore', half, r); }} onNext={() => setPhase('own')} />}
        {phase === 'own' && <OwnFive skillId={skillId} onEnd={() => { playClear(); setPhase('done'); }} />}
        {phase === 'done' && (
          <div className="max-w-xl mx-auto p-5 sm:p-6 pop">
            <div className="nm-panel p-6 sm:p-8 text-center space-y-5">
              <Art name={skill.module} eager className="w-full h-[180px]" />
              <h2 className="text-2xl sm:text-3xl font-black text-content leading-snug">「{skill.label}」の へや、<span className="inline-block">見おわったよ！</span></h2>
              <p className="text-xl font-bold text-content">{praiseClear(true)}</p>
              <button onClick={onExit} className="nm-primary min-h-[64px] px-10 text-xl font-black" data-accent={accent}>わざの 一覧へ</button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
};

export const ExploreScreen: React.FC<{ module?: string; onExit: () => void }> = ({ module, onExit }) => {
  const [skill, setSkill] = useState<string | null>(null);
  const mastery = useProgressStore((s) => s.mastery);
  if (skill) return <Run1 skillId={skill} onExit={() => setSkill(null)} />;
  const mods: [string, string, 'math' | 'sci'][] = [
    ...Object.entries(MATH_MODULES).map(([k, v]) => [k, v, 'math'] as [string, string, 'math']),
    ...Object.entries(SCI_MODULES).map(([k, v]) => [k, v, 'sci'] as [string, string, 'sci']),
  ];
  const shown = module ? mods.filter(([k]) => k === module) : mods;
  return (
    <AppShell title="へやを めぐる" subtitle="気になる わざを えらぼう" onBack={onExit}>
      <div className="h-full overflow-y-auto p-4 md:p-6">
        <div className="max-w-5xl mx-auto space-y-10 pb-16">
          {shown.map(([key, name, subj]) => (
            <section key={key} className="space-y-4">
              <div className={`flex items-center gap-3 sm:gap-5 ${module ? 'nm-panel p-3 sm:p-4' : ''}`}>
                <Art name={key} eager={!!module} className={module ? 'w-[120px] h-[100px] sm:w-[240px] sm:h-[180px] shrink-0' : 'w-[104px] h-[78px] shrink-0'} />
                <div className="min-w-0">
                  <h2 className={`text-xl sm:text-2xl font-black ${subj === 'sci' ? 'text-sci' : 'text-math'}`}>{subj === 'sci' ? '理科' : '算数'}：{name}</h2>
                  <p className="text-sm sm:text-base font-bold text-muted leading-snug"><RichText text={ROOM_HOOKS[key] ?? ''} /></p>
                </div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {SKILLS.filter((s) => s.module === key).map((s) => {
                  const m = mastery[s.id];
                  const ok = isMastered(m as never);
                  const streak = Math.min(m?.perfectStreak ?? 0, 5);
                  return (
                    <button key={s.id} onClick={() => setSkill(s.id)} className="nm-raised text-left whitespace-normal p-5 flex flex-col gap-2">
                      <span className="flex items-start justify-between gap-2 w-full">
                        <span className="font-black text-lg text-content leading-snug">{s.label}</span>
                        {ok && <span className={`shrink-0 w-7 h-7 rounded-full inline-flex items-center justify-center text-white ${subj === 'sci' ? 'bg-sci' : 'bg-brand'}`} role="img" aria-label="できるように なった"><Check size={18} strokeWidth={3.5} /></span>}
                      </span>
                      <span className="block text-sm font-bold text-muted leading-relaxed">{s.desc}</span>
                      <span className="mt-auto pt-1 flex items-center justify-between gap-2 w-full">
                        <span className="flex gap-2" role="img" aria-label={`れんぞく ノーミス ${streak} / 5`}>
                          {Array.from({ length: 5 }, (_, i) => <span key={i} className={`w-4 h-4 !rounded-full ${i < streak ? (subj === 'sci' ? 'bg-sci' : 'bg-brand') : 'nm-inset nm-sm !bg-surface-3'}`} />)}
                        </span>
                        <span className={`nm-raised nm-sm !rounded-full w-8 h-8 shrink-0 inline-flex items-center justify-center ${subj === 'sci' ? 'text-sci' : 'text-math'}`} aria-hidden><ChevronRight size={18} strokeWidth={3} /></span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </AppShell>
  );
};
