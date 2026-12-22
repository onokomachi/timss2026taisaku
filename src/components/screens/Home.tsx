/** ホーム：きょうの5問（この週に やった日）／せかいの 中の きみ・きろく／算数の エリア・理科の エリア／本番もぎ／スペシャル エリア／コレクション */
import React, { useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Settings as SettingsIcon, Play, Timer, Compass, BookMarked, Check, ChevronRight } from 'lucide-react';
import { ForgettingChip, ClassGoalMeter, useClassWeekGoal } from 'learning-app-kit/react';
import { isMastered } from 'learning-app-kit/review';
import { Settings } from '../Settings';
import { GoalRing } from '../ui/GoalRing';
import { RoomIcon } from '../ui/RoomIcon';
import { RichText } from '../figures/RichText';
import { ROOM_HOOKS } from '../../content/roomHooks';
import { WorldCards } from '../home/WorldCards';
import { MATH_MODULES, SCI_MODULES, SKILLS, SKILL_BY_ID } from '../../content/skills';
import { useProgressStore } from '../../store/progressStore';
import { useProfileStore, WHEN_LABEL } from '../../store/profileStore';
import { dueSkills, allSkillIds } from '../../lib/picker';
import { useContentReady } from '../../lib/contentLoader';
import { useDue } from '../../lib/useDue';
import { useStudent } from '../../lib/useStudent';
import { PORTAL } from '../../lib/portal';

export interface HomeProps {
  onToday: () => void;
  onExplore: (module?: string) => void;
  onMock: () => void;
  onPsi: (k: 'ensoku' | 'mebae') => void;
  onZukan: () => void;
  onWorld: () => void;
  onRecord: () => void;
}

const DOW = ['月', '火', '水', '木', '金', '土', '日'];
const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function weekDays(): { key: string; dow: string; today: boolean }[] {
  const now = new Date();
  const mon = new Date(now); mon.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  return DOW.map((dow, i) => { const d = new Date(mon); d.setDate(mon.getDate() + i); return { key: dayKey(d), dow, today: dayKey(d) === dayKey(now) }; });
}

export const Home: React.FC<HomeProps> = ({ onToday, onExplore, onMock, onPsi, onZukan, onWorld, onRecord }) => {
  const [showSettings, setShowSettings] = useState(false);
  const mastery = useProgressStore((s) => s.mastery);
  const review = useProgressStore((s) => s.review);
  const days = useProgressStore((s) => s.days);
  const when = useProfileStore((s) => s.when);
  const student = useStudent();
  const { serverDue } = useDue();
  const goal = useClassWeekGoal(PORTAL, student?.studentId);

  const due = useMemo(() => dueSkills({ mastery, review, serverDue }), [mastery, review, serverDue]);
  const week = useMemo(weekDays, []);
  const contentReady = useContentReady();
  const availableSkills = useMemo(() => { const ok = new Set(allSkillIds()); return SKILLS.filter((s) => ok.has(s.id)); }, [contentReady]);
  const done = (id: string) => isMastered(mastery[id] as never);

  const room = (key: string, name: string, subj: 'math' | 'sci') => {
    const list = availableSkills.filter((s) => s.module === key);
    const n = list.filter((s) => done(s.id)).length;
    return (
      <button key={key} onClick={() => onExplore(key)} className="nm-raised text-left whitespace-normal p-4 sm:p-5 flex flex-col gap-3">
        <span className="flex items-center gap-3">
          <RoomIcon name={key} />
          <span className={`flex-1 min-w-0 font-black text-lg lg:text-xl leading-tight ${subj === 'sci' ? 'text-sci' : 'text-math'}`}>{name.replace('ものの', 'ものの\u200b')}</span>
          <ChevronRight size={22} strokeWidth={3} className={`shrink-0 ${subj === 'sci' ? 'text-sci' : 'text-math'}`} aria-hidden />
        </span>
        <span className="block text-sm font-bold text-content leading-snug"><RichText text={ROOM_HOOKS[key] ?? ''} /></span>
        <span className="mt-auto block text-xs font-bold text-muted leading-snug">できるように なった わざ <span className="whitespace-nowrap"><span className="font-black text-content text-sm">{n}</span> / {list.length}</span></span>
        <span className="nm-inset nm-sm !rounded-full flex gap-[3px] p-[3px]" aria-hidden>
          {list.map((s) => <span key={s.id} data-accent={subj} className={`h-2.5 flex-1 rounded-full ${done(s.id) ? 'bar-on' : 'bg-surface-3'}`} />)}
        </span>
      </button>
    );
  };

  const floor = (subj: 'math' | 'sci', title: string, mods: Record<string, string>) => (
    <section className="space-y-4" aria-label={title}>
      <h2 className="flex items-center gap-3 text-2xl font-black text-content">
        <span className={`w-3 h-7 rounded-full ${subj === 'sci' ? 'bg-sci' : 'bg-brand'}`} aria-hidden />{title}
      </h2>
      <div className={`grid gap-5 sm:grid-cols-2 md:grid-cols-3 ${subj === 'sci' ? 'lg:grid-cols-4' : ''}`}>{Object.entries(mods).map(([k, v]) => room(k, v, subj))}</div>
    </section>
  );

  const go = <span className="ml-auto shrink-0 text-muted" aria-hidden><ChevronRight size={22} strokeWidth={3} /></span>;

  return (
    <div className="h-screen overflow-y-auto bg-bg">
      <header className="sticky top-0 z-20 glass-bar glass-top">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0 [word-break:keep-all]">
            <h1 className="text-base min-[390px]:text-lg sm:text-2xl font-black text-content leading-tight">TIMSS <span className="whitespace-nowrap">ワールドチャレンジ</span></h1>
            <p className="text-xs sm:text-sm font-bold text-muted">せかいの 4年生と いっしょに ちょうせん！</p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <GoalRing />
            <button onClick={() => setShowSettings(true)} className="nm-raised nm-sm !rounded-full min-h-[52px] min-w-[52px] sm:px-4 text-content inline-flex items-center justify-center gap-2 font-bold" aria-label="せってい"><SettingsIcon size={22} /><span className="hidden md:inline">せってい</span></button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-6 pt-4 pb-28 space-y-7">
        {/* きょうの5問（げんかんの 大きな 板） */}
        <section className="nm-panel relative grid gap-5 lg:gap-8 md:grid-cols-2 items-center p-5 sm:p-8 lg:p-10">
          <div className="aurora" aria-hidden />
          <div className="relative min-w-0 space-y-5">
            <div className="space-y-1">
              <p className="text-sm sm:text-base font-bold text-muted">{when.length ? `${when.map((w) => WHEN_LABEL[w]).join('・')} に やる` : 'いつ やるかは せっていで きめられるよ'}</p>
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-content leading-tight">きょうの 5問</h2>
              <p className="text-base font-bold text-muted">算数と 理科を まぜて 5問だけ</p>
            </div>
            <button onClick={onToday} className="nm-primary w-full sm:w-auto min-h-[72px] px-14 text-2xl font-black inline-flex items-center justify-center gap-3"><Play size={26} fill="currentColor" /> はじめる</button>
          </div>
          <div className="glass relative min-w-0 p-4 sm:p-6 space-y-4">
            <div role="group" aria-label="この週に やった日">
              <div className="text-sm font-black text-content mb-2">この週に やった日</div>
              <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center">
                {week.map((d) => {
                  const on = days.includes(d.key);
                  return (
                    <div key={d.key} role="img" aria-label={`${d.dow}曜日 ${on ? 'やった' : ''}${d.today ? '（きょう）' : ''}`} className="flex flex-col items-center gap-1.5">
                      <span className={`text-xs font-black ${d.today ? 'text-brand-strong' : 'text-content'}`}>{d.dow}</span>
                      <span className={`w-9 h-9 lg:w-11 lg:h-11 !rounded-full inline-flex items-center justify-center ${on ? 'nm-selected' : 'nm-inset nm-sm'} ${d.today ? 'outline-[3px] outline-solid outline-offset-2 outline-brand' : ''}`}>
                        {on && <Check size={22} strokeWidth={3.5} />}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            {due.length > 0 && (
              <div className="flex flex-wrap gap-2" role="group" aria-label="わすれかけ">
                {due.slice(0, 4).map((d) => (
                  <span key={d.skillId} className="rounded-full bg-white/80 inline-flex items-center gap-2 pl-3 pr-1.5 py-1 text-sm font-black text-content">
                    {SKILL_BY_ID[d.skillId]?.label} <ForgettingChip kind={d.kind} />
                  </span>
                ))}
              </div>
            )}
            <div className="rounded-3xl bg-white/70 empty:hidden">
              <ClassGoalMeter goal={goal} accent="#1d4ed8" doneColor="#92400e" textColor="#14213d" trackColor="#d6deeb" />
            </div>
          </div>
        </section>

        <WorldCards onWorld={onWorld} onRecord={onRecord} />

        {floor('math', '算数の エリア', MATH_MODULES)}
        {floor('sci', '理科の エリア', SCI_MODULES)}

        <div className="flex justify-center">
          <button onClick={() => onExplore()} className="nm-raised !rounded-full min-h-[56px] px-8 font-black text-content inline-flex items-center gap-2"><Compass size={20} /> ぜんぶの エリアを 見る <ChevronRight size={20} /></button>
        </div>

        {/* 本番もぎ・スペシャル エリア・コレクション */}
        <section className="grid gap-5 lg:grid-cols-3">
          <button onClick={onMock} className="nm-raised text-left whitespace-normal p-5 flex items-center gap-4">
            <RoomIcon icon={Timer} />
            <span className="min-w-0"><span className="block text-xl font-black text-content">本番もぎ</span><span className="block text-sm font-bold text-muted">TIMSS と 同じ 画面で 18分か 36分</span></span>
            {go}
          </button>
          <div className="nm-panel !rounded-[28px] p-5 space-y-3">
            <div className="flex items-center gap-2 text-xl font-black text-content"><Compass className="text-brand" size={24} /> スペシャル エリア</div>
            <div className="flex flex-col gap-3">
              <button onClick={() => onPsi('ensoku')} className="nm-raised nm-sm !rounded-2xl min-h-[52px] px-4 py-2 flex items-center gap-2 text-left whitespace-normal font-black text-math">算数：えんそくの けいかく{go}</button>
              <button onClick={() => onPsi('mebae')} className="nm-raised nm-sm !rounded-2xl min-h-[52px] px-4 py-2 flex items-center gap-2 text-left whitespace-normal font-black text-sci">理科：たねの めばえ 実験{go}</button>
            </div>
          </div>
          <button onClick={onZukan} className="nm-raised text-left whitespace-normal p-5 flex items-center gap-4">
            <RoomIcon icon={BookMarked} accent="sci" />
            <span className="min-w-0"><span className="block text-xl font-black text-content">コレクション</span><span className="block text-sm font-bold text-muted">理科の カードを あつめよう</span></span>
            {go}
          </button>
        </section>
      </main>
      <AnimatePresence>{showSettings && <Settings onClose={() => setShowSettings(false)} />}</AnimatePresence>
    </div>
  );
};
