/** とくべつな へや（PSI の課題）：えんそくの けいかく（算数）／たねの めばえ 実験（理科） */
import React, { useMemo, useState } from 'react';
import { FlaskConical, Play, Check, RotateCcw, Compass } from 'lucide-react';
import { AppShell } from '../shared/AppShell';
import { makeEnsoku, makeMebae, seedGrowth, SEED_DAYS, condDiffs, type PsiStep, type SeedCond } from '../../content/psi';
import { recordSet } from '../../lib/record';
import { praiseClear } from '../../lib/praise';
import { playClear, playCorrect } from '../../lib/sound';
import { useProgressStore } from '../../store/progressStore';
import { QuestionRound } from '../round/QuestionRound';
import { Art } from '../ui/Art';
import { RichText } from '../figures/RichText';
import { FigureView } from '../figures/FigureView';

const TOG = 'tap flex-1 px-4 rounded-xl border-2 font-black text-base';

const Pick: React.FC<{ label: string; a: string; b: string; value: boolean; onChange: (v: boolean) => void }> = ({ label, a, b, value, onChange }) => (
  <div className="flex items-center gap-2">
    <span className="w-24 shrink-0 font-black text-content text-base">{label}</span>
    <button className={`${TOG} ${value ? 'border-sci bg-sci-soft text-sci' : 'border-line text-muted'}`} aria-pressed={value} onClick={() => onChange(true)}>{a}</button>
    <button className={`${TOG} ${!value ? 'border-sci bg-sci-soft text-sci' : 'border-line text-muted'}`} aria-pressed={!value} onClick={() => onChange(false)}>{b}</button>
  </div>
);

/** 簡単な シミュレーション：水・温度・光を ボタンで えらんで、日ごとの 芽の 長さを 表に 出す */
const SimStep: React.FC<{ step: Extract<PsiStep, { kind: 'sim' }>; kicker: string; onDone: (firstOk: boolean) => void }> = ({ step, kicker, onDone }) => {
  const [A, setA] = useState<SeedCond>({ water: true, warm: true, light: true });
  const [B, setB] = useState<SeedCond>({ water: true, warm: true, light: true });
  const [ran, setRan] = useState<{ a: SeedCond; b: SeedCond; diffs: number } | null>(null);
  const [first, setFirst] = useState<boolean | null>(null);
  const run = () => {
    const diffs = condDiffs(A, B).length;
    setRan({ a: { ...A }, b: { ...B }, diffs });
    if (first === null) setFirst(diffs === 1);
    if (diffs === 1) playCorrect();
  };
  const ok = ran?.diffs === 1;
  const sets = (c: SeedCond, set: (c: SeedCond) => void, name: string) => (
    <div className="rounded-3xl border-2 border-line bg-surface p-4 space-y-2">
      <div className="font-black text-lg text-content">{name}</div>
      <Pick label="水" a="あり" b="なし" value={c.water} onChange={(v) => set({ ...c, water: v })} />
      <Pick label="あたたかさ" a="25度" b="10度" value={c.warm} onChange={(v) => set({ ...c, warm: v })} />
      <Pick label="光" a="明るい" b="暗い" value={c.light} onChange={(v) => set({ ...c, light: v })} />
    </div>
  );
  return (
    <div className="max-w-4xl mx-auto w-full p-4 md:p-6 pb-32 md:pb-32">
      <div className="q-sheet space-y-5">
      <div className="text-sm font-black text-muted">{kicker}</div>
      <div className="rounded-3xl border-2 border-sci/30 bg-sci-soft p-5"><p className="text-xl font-black text-content leading-relaxed"><FlaskConical className="inline text-sci mr-1" size={22} /> {step.stem}</p></div>
      <div className="grid gap-4 md:grid-cols-2">{sets(A, setA, 'たね A')}{sets(B, setB, 'たね B')}</div>
      <div className="flex justify-center"><button onClick={run} data-accent="sci" className="nm-primary min-h-[60px] px-10 font-black text-xl inline-flex items-center gap-2"><Play size={20} /> やってみる</button></div>
      {ran && (
        <div className="rounded-3xl border-2 border-line bg-surface p-4 space-y-3 pop">
          <FigureView figure={{ type: 'table', head: ['めの 長さ（mm）', ...SEED_DAYS], rows: [['たね A', ...seedGrowth(ran.a)], ['たね B', ...seedGrowth(ran.b)]] }} />
          {ok
            ? <p className="font-black text-emerald-700 flex items-center gap-2"><Check /> ちがう ところが 1つだけの 実験だね。結果の ちがいは その 条件の せいと 言えるよ。</p>
            : <p className="font-bold text-amber-800 bg-amber-50 border-2 border-amber-300 rounded-2xl p-3">{ran.diffs === 0 ? 'A と B が 同じ 条件だよ。調べたい 条件を 1つ ちがえて みよう。' : `ちがう ところが ${ran.diffs}つ あるよ。1つだけ ちがえると、何が 原因か わかるよ。`}<RotateCcw className="inline ml-1" size={16} /></p>}
        </div>
      )}
      </div>
      <div className="fixed bottom-0 inset-x-0 glass-bar glass-bottom p-3 z-30">
        <div className="max-w-4xl mx-auto flex justify-end">
          <button disabled={!ok} onClick={() => onDone(first === true)} data-accent="sci" className="nm-primary min-h-[60px] min-w-[200px] px-8 text-xl font-black">つぎへ</button>
        </div>
      </div>
    </div>
  );
};

export const PsiScreen: React.FC<{ kind: 'ensoku' | 'mebae'; onExit: () => void }> = ({ kind, onExit }) => {
  const task = useMemo(() => (kind === 'ensoku' ? makeEnsoku : makeMebae)(Math.floor(Math.random() * 1e6)), [kind]);
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [done, setDone] = useState(false);
  const [res, setRes] = useState<{ s: string; c: boolean }[]>([]);
  const accent = task.subject;
  const finish = (final: { s: string; c: boolean }[]) => { recordSet(task.id === 'psi-ensoku' ? 'psi-ensoku' : 'psi-mebae', task.id, task.title, final); playClear(); setDone(true); };
  const add = (r: { s: string; c: boolean }) => setRes((x) => [...x, r]);

  const leave = () => {
    if (started && !done) useProgressStore.getState().recordResult({ moduleId: task.id, skillId: task.id, label: task.title, correct: false, abandoned: true });
    onExit();
  };
  const step = task.steps[i];
  const kicker = `${task.title}　${i + 1} / ${task.steps.length}`;
  const next = (final?: { s: string; c: boolean }[]) => { if (i === task.steps.length - 1) finish(final ?? res); else setI(i + 1); };

  return (
    <AppShell title={task.title} subtitle="とくべつな へや" onBack={leave}>
      <div className="h-full overflow-y-auto">
        {!started && (
          <div className="max-w-2xl mx-auto p-6 space-y-5">
            <div className="nm-panel p-5 sm:p-7 space-y-4">
              <Art name="hero" eager className="w-full aspect-[14/9] max-h-[220px]" />
              <div className={`nm-tag font-black text-sm ${accent === 'sci' ? 'text-sci' : 'text-math'}`}><Compass size={18} /> とくべつな へや</div>
              <h2 className="text-3xl font-black text-content">{task.title}</h2>
              <p className="text-lg font-bold text-content leading-relaxed"><RichText text={task.intro} /></p>
            </div>
            <div className="flex justify-center"><button onClick={() => setStarted(true)} data-accent={accent} className="nm-primary min-h-[64px] px-14 text-xl font-black">はじめる</button></div>
          </div>
        )}
        {started && !done && step?.kind === 'item' && (
          <QuestionRound key={i} item={step.item} accent={accent} kicker={kicker} nextLabel={i === task.steps.length - 1 ? 'おわる' : 'つぎへ'}
            onResult={(r) => add({ s: step.item.skillId, c: r.correct })}
            onNext={() => next()} />
        )}
        {started && !done && step?.kind === 'sim' && (
          <SimStep key={i} step={step} kicker={kicker} onDone={(ok) => { const r = { s: 'bc-lifecycle', c: ok }; add(r); next([...res, r]); }} />
        )}
        {done && (
          <div className="max-w-xl mx-auto p-5 sm:p-6 pop">
            <div className="nm-panel p-6 sm:p-8 text-center space-y-5">
            <Art name="hero" eager className="w-full aspect-[14/9] max-h-[200px]" />
            <h2 className="text-3xl font-black text-content">「{task.title}」 おわり！</h2>
            <p className="text-xl font-bold text-content">{praiseClear(res.every((x) => x.c))}</p>
            <p className="text-lg font-bold text-muted">さいごまで じっくり 考えたね。</p>
            <button onClick={onExit} data-accent={accent} className="nm-primary min-h-[64px] px-12 text-xl font-black">ホームへ</button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
};
