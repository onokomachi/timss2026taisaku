/**
 * せかいの 中の きみ：本番もぎの 結果から 出す「めやす」（docs/WORLD-RECORD.md）。
 * 道の上の 自分と 国の平均／100人の 絵／つぎの 一歩。点数・順位は 出さない。くらべる国は 子どもが 1つ えらぶ。
 */
import React, { useState } from 'react';
import { Check, ChevronRight, Play, Timer, TrendingUp } from 'lucide-react';
import { AppShell } from '../shared/AppShell';
import { WorldRoad } from '../world/WorldRoad';
import { HundredPeople } from '../world/HundredPeople';
import { RoomIcon } from '../ui/RoomIcon';
import { STAGES, WORLD_COUNTRIES, WORLD_SOURCE, type Subject } from '../../content/world';
import { positionOf, reached } from '../../lib/world';
import { targets } from '../../lib/insight';
import { MATH_MODULES, SCI_MODULES, SKILL_BY_ID } from '../../content/skills';
import { recentMockItems, useAnswerStore } from '../../store/answerStore';
import { useProgressStore } from '../../store/progressStore';
import { useProfileStore } from '../../store/profileStore';

/** えらぶ ボタンは 五十音順（成績の順に ならべない） */
const PICKS = ['us', 'gb', 'au', 'kr', 'sg', 'tw', 'de', 'jp', 'fi', 'hk'].map((id) => WORLD_COUNTRIES.find((c) => c.id === id)!);
/** 本番もぎを まだ していないとき、100人の 絵で 見せる ステージ */
const SAMPLE_STAGE = 3;

export interface WorldScreenProps {
  initialSubject?: Subject;
  onExit: () => void;
  onExplore: (module: string) => void;
  onMock: () => void;
  onToday: () => void;
}

export const WorldScreen: React.FC<WorldScreenProps> = ({ initialSubject, onExit, onExplore, onMock, onToday }) => {
  const answers = useAnswerStore((s) => s.answers);
  const mocks = useAnswerStore((s) => s.mocks);
  const mastery = useProgressStore((s) => s.mastery);
  const saved = useProfileStore((s) => s.worldCountry);
  const setCountry = useProfileStore((s) => s.setWorldCountry);
  const [subject, setSubject] = useState<Subject>(() => initialSubject
    ?? (!positionOf(recentMockItems(mocks, 'math')) && positionOf(recentMockItems(mocks, 'sci')) ? 'sci' : 'math'));

  const sci = subject === 'sci';
  const country = PICKS.find((c) => c.id === saved) ?? PICKS.find((c) => c.id === 'jp')!;
  const pos = positionOf(recentMockItems(mocks, subject));
  const count = mocks.filter((m) => m.b === subject).length;
  const prev = count >= 2 ? positionOf(recentMockItems(mocks, subject, count - 1)) : null;
  const up = pos && prev ? pos.step - prev.step : 0;

  const stage = pos ? Math.max(1, pos.stage) : SAMPLE_STAGE;
  const n = reached(country.id, subject, stage);
  const next = targets(answers, mastery, 3, subject);
  const accentText = sci ? 'text-sci' : 'text-brand-strong';
  const starting = pos?.stage === 0;

  const road = (
    <section className="nm-panel relative p-2.5 sm:p-5" aria-label="道">
      <div className="aurora" aria-hidden />
      <div className="glass relative p-3 sm:p-6 space-y-4">
        {!pos && <p className="inline-block rounded-full bg-white px-3 py-1 text-xs font-black text-content">見本の 道</p>}
        <div className={pos ? '' : 'opacity-80'}><WorldRoad subject={subject} pos={pos} countryId={country.id} /></div>
        {pos ? (
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-3xl bg-white/85 p-4 space-y-2">
              {pos.stage === 0 ? (
                <>
                  <h2 className={`text-2xl sm:text-3xl font-black leading-snug ${accentText}`}>スタートに むかって 出発！</h2>
                  <p className="text-sm sm:text-base font-bold text-content leading-relaxed">ステージ1「{STAGES[0].name}」は、{STAGES[0].can[subject]} ステージだよ。</p>
                </>
              ) : (
                <>
                  <h2 className="text-xl sm:text-2xl font-black text-content leading-snug">いまの めやす：<span className={`inline-block ${accentText}`}>ステージ{pos.stage} {STAGES[pos.stage - 1]!.name}</span></h2>
                  <p className="text-sm sm:text-base font-bold text-content leading-relaxed">この ステージで できること：{STAGES[pos.stage - 1]!.can[subject]}</p>
                </>
              )}
            </div>
            <div className="rounded-3xl bg-white/85 p-4 flex flex-col justify-center gap-2">
              <p className="text-xl sm:text-2xl font-black text-content leading-snug">
                {pos.toNext === null ? 'いちばん 上の ステージに とどいたよ！' : <>{pos.stage === 0 ? 'ステージ1まで' : 'つぎの ステージまで'} <span className={`inline-block text-3xl ${accentText}`}>あと {pos.toNext}歩</span></>}
              </p>
              {up > 0
                ? <p className="flex items-start gap-2 text-base font-black text-emerald-800"><TrendingUp size={22} strokeWidth={3} className="shrink-0" aria-hidden />前の 本番もぎの ときより {up}歩 すすんだ！</p>
                : <p className="text-sm font-bold text-content">さいきん 3回の 本番もぎから 出しているよ</p>}
              <p className="text-xs font-bold text-content">道の 1マスが 1歩だよ。</p>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl bg-white/85 p-4 sm:p-5 flex flex-col md:flex-row md:items-center gap-4">
            <p className="flex-1 text-lg sm:text-xl font-black text-content leading-snug">本番もぎ（18分）で 半分より 多く こたえると <span className="inline-block">きみの 場所が 出るよ</span></p>
            <button onClick={onMock} data-accent={subject} className="nm-primary min-h-[60px] px-8 text-lg font-black inline-flex items-center justify-center gap-2"><Timer size={22} aria-hidden />本番もぎに ちょうせん</button>
          </div>
        )}
      </div>
    </section>
  );

  const people = (
    <section className="nm-panel !rounded-[28px] p-4 sm:p-6 space-y-4">
      <h2 className="text-lg sm:text-xl font-black text-content leading-snug">もし {country.name}の 4年生 <span className="inline-block">100人の 中に 入ったら</span></h2>
      <div role="group" aria-label="くらべる 国">
        <p className="text-sm font-black text-muted mb-2">くらべる 国を 1つ えらぼう</p>
        <div className="flex flex-wrap gap-2.5">
          {PICKS.map((c) => {
            const on = c.id === country.id;
            return (
              <button key={c.id} onClick={() => setCountry(c.id)} aria-pressed={on} data-accent={subject}
                className={`min-h-[44px] min-w-[44px] px-3.5 !rounded-full text-sm font-black inline-flex items-center gap-1 ${on ? 'nm-selected' : 'nm-raised nm-sm text-content'}`}>
                {on && <Check size={16} strokeWidth={3.5} aria-hidden />}{c.name}
              </button>
            );
          })}
        </div>
      </div>
      <HundredPeople n={n} me={!!pos && pos.stage >= 1} subject={subject} stage={stage} />
      <div className="nm-inset p-4 space-y-2" aria-live="polite">
        <p className="text-base sm:text-lg font-black text-content leading-relaxed">
          {starting
            ? <>ステージ1に とどくと、この {n}人の なかまに 入れるよ</>
            : <>{country.name}では 100人の うち <span className={`text-2xl ${accentText}`}>{n}人</span>が ステージ{stage}に とどいているよ。{pos && 'きみも その なかま！'}</>}
        </p>
        {pos && pos.stage >= 1 && pos.stage < 4 && (
          <p className="text-sm sm:text-base font-bold text-content">つぎの ステージ{pos.stage + 1}に とどくのは {reached(country.id, subject, pos.stage + 1)}人だよ。</p>
        )}
        <p className="text-sm font-bold text-muted">世界の まん中の 国では、100人の うち {reached('mid', subject, stage)}人が ステージ{stage}に とどいているよ。</p>
      </div>
    </section>
  );

  const steps = (
    <section className="nm-panel !rounded-[28px] p-4 sm:p-6 space-y-4">
      <h2 className={`font-black text-content ${starting ? 'text-2xl' : 'text-lg sm:text-xl'}`}>つぎの 一歩</h2>
      {next.length > 0 ? (
        <>
          <p className="text-sm font-bold text-muted">ここを れんしゅうすると 力が つくよ。</p>
          <div className="flex flex-col gap-4">
            {next.map((t, i) => {
              const s = SKILL_BY_ID[t.skillId]!;
              const main = !!pos && i === 0;
              return (
                <button key={t.skillId} onClick={() => onExplore(s.module)} data-accent={subject}
                  className={`${main ? 'nm-primary !rounded-[28px]' : 'nm-raised'} text-left whitespace-normal p-4 min-h-[76px] flex items-center gap-3`}>
                  <RoomIcon name={s.module} size="sm" />
                  <span className="flex-1 min-w-0">
                    <span className={`block text-lg font-black leading-snug ${main ? 'text-white' : 'text-content'}`}>{s.label}</span>
                    <span className={`block text-xs font-bold ${main ? 'text-white' : 'text-muted'}`}>{(sci ? SCI_MODULES : MATH_MODULES)[s.module]}の エリアへ</span>
                  </span>
                  <ChevronRight size={22} strokeWidth={3} className={`shrink-0 ${main ? 'text-white' : accentText}`} aria-hidden />
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-4">
          {pos && <button onClick={onMock} data-accent={subject} className="nm-primary !rounded-[28px] whitespace-normal min-h-[68px] px-5 py-3 text-lg font-black inline-flex items-center justify-center gap-2"><Timer size={22} className="shrink-0" aria-hidden />本番もぎに もう一度 ちょうせん</button>}
          <button onClick={onToday} className="nm-raised min-h-[68px] px-5 text-lg font-black text-content inline-flex items-center justify-center gap-2"><Play size={22} className={accentText} aria-hidden />きょうの 5問</button>
        </div>
      )}
    </section>
  );

  return (
    <AppShell title="せかいの 中の きみ" subtitle="本番もぎから 出す めやすだよ" onBack={onExit}>
      <div className="h-full overflow-y-auto p-3 sm:p-4 md:p-6">
        <div className="max-w-5xl mx-auto space-y-6 pb-16">
          <div className="flex justify-center gap-4" role="group" aria-label="教科">
            {(['math', 'sci'] as const).map((b) => {
              const on = subject === b;
              return (
                <button key={b} onClick={() => setSubject(b)} aria-pressed={on} data-accent={b}
                  className={`min-h-[48px] min-w-[130px] px-6 !rounded-full text-lg font-black inline-flex items-center justify-center gap-2 ${on ? 'nm-selected' : 'nm-raised nm-sm text-content'}`}>
                  {on && <Check size={20} strokeWidth={3.5} aria-hidden />}{b === 'math' ? '算数' : '理科'}
                </button>
              );
            })}
          </div>

          {road}
          {/* スタートの 手前の子は、つぎの一歩を 先に */}
          <div className="grid gap-6 lg:grid-cols-2 items-start">
            {starting ? <>{steps}{people}</> : <>{people}{steps}</>}
          </div>

          <footer className="text-xs font-bold text-muted leading-relaxed space-y-1 px-1">
            <p>これは めやすです。このアプリの 問題は 本物の TIMSS と 同じ ものさしでは はかっていないので、本当の 点数や 順位では ありません。</p>
            <p className="[word-break:normal]">{WORLD_SOURCE}</p>
          </footer>
        </div>
      </div>
    </AppShell>
  );
};
