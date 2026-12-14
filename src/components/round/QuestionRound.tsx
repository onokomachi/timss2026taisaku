/**
 * 練習の1問。「こたえる」を おすまで 採点しない。1回で 結果が 決まり、くわしい フィードバック（explain・診断）を 出す。
 * 記録は onResult（問題の数字・答えの値は 送らない）。次へ すすむのは 子どもが ボタンを おしたとき。
 */
import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Lightbulb } from 'lucide-react';
import type { Item } from '../../content/types';
import { emptyResp, hasAnswer, judge, matchDiag, answerText, respForRecord, type Resp } from '../../lib/grade';
import { MISS } from '../../lib/missTypes';
import { praiseClear, encourage } from '../../lib/praise';
import { playCorrect, playSoftTry } from '../../lib/sound';
import { RichText } from '../figures/RichText';
import { QuestionBody, type Stage } from './QuestionBody';

export interface RoundResult {
  correct: boolean;
  /** まちがいの型（MISS の名前）。なければ undefined */
  miss?: string;
  missAnswer?: string;
}

interface Props {
  item: Item;
  accent?: 'math' | 'sci';
  hint?: string;
  kicker?: React.ReactNode;
  nextLabel?: string;
  /** フィードバックの下に 足す ひょうじ（ずかんに 入ったよ など） */
  extra?: React.ReactNode;
  onResult: (r: RoundResult) => void;
  onNext: () => void;
}

export const QuestionRound: React.FC<Props> = ({ item, accent = 'math', hint, kicker, nextLabel = 'つぎへ', extra, onResult, onNext }) => {
  const [resp, setResp] = useState<Resp>(() => emptyResp(item.answer));
  const [reasonResp, setReasonResp] = useState<number | null>(null);
  const [stage, setStage] = useState<Stage>('answer');
  const [res, setRes] = useState<{ ok: boolean; diag: { miss: string; hint: string } | null; praise: string } | null>(null);

  const ready = stage === 'answer' ? hasAnswer(item.answer, resp) : reasonResp !== null;
  const reasonMode = !!item.reason;

  const submit = () => {
    if (res || !ready) return;
    if (stage === 'answer' && reasonMode) { setStage('reason'); return; }
    const ok1 = judge(item.answer, resp);
    const ok2 = !item.reason || reasonResp === item.reason.correct;
    const ok = ok1 && ok2;
    const diag = !ok1 ? matchDiag(item, resp) : !ok2 ? { miss: 'reason-miss', hint: '答えは よかったよ。そう 考えた 理由を もう一度 ふりかえろう。' } : null;
    const miss = !ok ? (diag?.miss ?? 'other') : undefined;
    setRes({ ok, diag, praise: ok ? praiseClear(true) : encourage() });
    if (ok) playCorrect(); else playSoftTry();
    onResult({ correct: ok, miss: miss && miss in MISS ? miss : miss, missAnswer: ok ? undefined : respForRecord(item.answer, resp) });
  };

  const correctText = useMemo(() => answerText(item.answer), [item]);
  const label = item.reason && stage === 'answer' ? 'りゆうを えらぶ' : 'こたえる';

  return (
    <div className="max-w-6xl mx-auto w-full p-4 md:p-6 pb-32 md:pb-32">
      <QuestionBody item={item} resp={resp} setResp={setResp} reasonResp={reasonResp} setReason={setReasonResp} stage={stage} locked={!!res} reveal={!!res} accent={accent} hint={hint} kicker={kicker} />

      {res && (
        <div role="status" aria-live="polite" className={`mt-6 rounded-3xl border-2 p-5 space-y-3 pop ${res.ok ? 'border-emerald-400 bg-emerald-50' : 'border-amber-300 bg-amber-50'}`}>
          <div className="flex items-center gap-2 font-black text-xl text-content">
            {res.ok ? <CheckCircle2 className="text-emerald-600" /> : <Lightbulb className="text-amber-600" />}
            {res.ok ? 'せいかい！' : 'おしい！ いっしょに かくにんしよう'}
          </div>
          <p className="font-bold text-lg text-content">{res.praise}</p>
          {!res.ok && <p className="font-bold text-content">ただしい こたえ：<span className="font-black text-lg"><RichText text={correctText} /></span></p>}
          {res.diag && !res.ok && <p className="font-bold text-content bg-surface rounded-2xl p-3 border border-line"><RichText text={res.diag.hint} /></p>}
          <p className="text-content font-bold leading-relaxed"><RichText text={item.explain} /></p>
          {extra}
        </div>
      )}

      <div className="fixed bottom-0 inset-x-0 bg-surface/95 backdrop-blur border-t border-line p-3 z-30">
        <div className="max-w-6xl mx-auto flex items-center justify-end gap-3">
          {!res ? (
            <button onClick={submit} disabled={!ready}
              className={`tap px-10 py-3 rounded-2xl text-xl font-black shadow ${ready ? (accent === 'sci' ? 'bg-sci text-white' : 'bg-brand text-on-brand') : 'bg-surface-3 text-faint'}`}>
              {label}
            </button>
          ) : (
            <button onClick={onNext} className={`tap px-8 py-3 rounded-2xl text-xl font-black shadow inline-flex items-center gap-2 ${accent === 'sci' ? 'bg-sci text-white' : 'bg-brand text-on-brand'}`}>
              {nextLabel} <ArrowRight />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
