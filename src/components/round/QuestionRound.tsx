/**
 * 練習の1問。「こたえる」を おすまで 採点しない。1回で 結果が 決まり、くわしい フィードバック（explain・診断）を 出す。
 * 記録は onResult（問題の数字・答えの値は 送らない）。次へ すすむのは 子どもが ボタンを おしたとき。
 */
import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Lightbulb, Rocket, Triangle } from 'lucide-react';
import type { Item } from '../../content/types';
import { emptyResp, hasAnswer, judge, matchDiag, answerText, respForRecord, type Resp } from '../../lib/grade';
import { MISS } from '../../lib/missTypes';
import { praiseClear, encourage } from '../../lib/praise';
import { playCorrect, playSoftTry } from '../../lib/sound';
import { RichText } from '../figures/RichText';
import { QuestionBody, type Stage } from './QuestionBody';
import { HintContent, HintPanel, type HintState } from './HintPanel';
import { aheadLabel } from '../../content/ahead';

export interface RoundResult {
  correct: boolean;
  /** まちがいの型（MISS の名前）。なければ undefined */
  miss?: string;
  missAnswer?: string;
  /** ヒントを 見てから 正解した（△）。まちがいの ときは つけない */
  helped?: boolean;
}

interface Props {
  item: Item;
  accent?: 'math' | 'sci';
  hint?: string;
  /** 練習の 画面（きょうの5問・自分で5問）：図のヒントの ボタンと「先どり」の 札を 出す。たんけん課題のように 力を はかる 場面では つけない */
  canHint?: boolean;
  /** 半分見本（これも 練習）：図のヒントを はじめから 開いて 出し、△に しない */
  helpFree?: boolean;
  kicker?: React.ReactNode;
  nextLabel?: string;
  /** フィードバックの下に 足す ひょうじ（ずかんに 入ったよ など） */
  extra?: React.ReactNode;
  onResult: (r: RoundResult) => void;
  onNext: () => void;
}

export const QuestionRound: React.FC<Props> = ({ item, accent = 'math', hint, canHint, helpFree, kicker, nextLabel = 'つぎへ', extra, onResult, onNext }) => {
  const [resp, setResp] = useState<Resp>(() => emptyResp(item.answer));
  const [reasonResp, setReasonResp] = useState<number | null>(null);
  const [stage, setStage] = useState<Stage>('answer');
  const [res, setRes] = useState<{ ok: boolean; diag: { miss: string; hint: string } | null; praise: string; helped: boolean } | null>(null);
  const practice = !!(canHint || helpFree);
  const help = practice ? item.help : undefined;
  const ahead = practice ? aheadLabel(item) : null;
  const [hintState, setHintState] = useState<HintState>(helpFree ? 'open' : 'closed');
  const seen = !!help && hintState === 'open';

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
    const helped = ok && seen && !helpFree;
    setRes({ ok, diag, praise: ok ? praiseClear(true) : encourage(), helped });
    if (ok) playCorrect(); else playSoftTry();
    onResult({ correct: ok, miss: miss && miss in MISS ? miss : miss, missAnswer: ok ? undefined : respForRecord(item.answer, resp), ...(helped ? { helped } : {}) });
  };

  const correctText = useMemo(() => answerText(item.answer), [item]);
  const label = item.reason && stage === 'answer' ? 'りゆうを えらぶ' : 'こたえる';

  return (
    <div className="max-w-6xl mx-auto w-full p-4 md:p-6 pb-32 md:pb-32">
      <QuestionBody item={item} resp={resp} setResp={setResp} reasonResp={reasonResp} setReason={setReasonResp} stage={stage} locked={!!res} reveal={!!res} accent={accent} hint={hint}
        kicker={ahead ? (
          <span className="flex flex-wrap items-center gap-2">
            {kicker}
            <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-3 px-2.5 py-1 text-xs font-black text-content whitespace-nowrap"><Rocket size={14} className="text-brand" aria-hidden />{ahead}</span>
          </span>
        ) : kicker}
        // 答えた あとは、見ていなければ ボタンを 出さない（まちがえた ときは 下の 解説に 図を 出す）
        help={help && (!res || seen) ? <HintPanel help={help} state={hintState} setState={setHintState} free={helpFree} /> : undefined} />

      {res && (
        <div role="status" aria-live="polite" className={`nm-feedback mt-7 border-2 p-5 sm:p-6 space-y-3 pop ${res.helped ? 'border-blue-400 bg-blue-50' : res.ok ? 'border-emerald-400 bg-emerald-50' : 'border-amber-300 bg-amber-50'}`}>
          <div className="flex items-center gap-2 font-black text-xl text-content">
            {res.helped ? <Triangle className="shrink-0 text-blue-700" strokeWidth={3} role="img" aria-label="さんかく" /> : res.ok ? <CheckCircle2 className="shrink-0 text-emerald-600" /> : <Lightbulb className="shrink-0 text-amber-600" />}
            {res.helped ? <span>ヒントを つかって <span className="inline-block">できた！</span></span> : res.ok ? 'せいかい！' : 'おしい！ いっしょに かくにんしよう'}
          </div>
          <p className="font-bold text-lg text-content">{res.praise}</p>
          {res.helped && <p className="font-bold text-content">あした ヒントなしで <span className="inline-block">もう一度 やってみよう</span></p>}
          {!res.ok && <p className="font-bold text-content">ただしい こたえ：<span className="font-black text-lg"><RichText text={correctText} /></span></p>}
          {res.diag && !res.ok && <p className="font-bold text-content bg-white rounded-2xl p-3 border border-line"><RichText text={res.diag.hint} /></p>}
          <p className="text-content font-bold leading-relaxed"><RichText text={item.explain} /></p>
          {help && !res.ok && !seen && (
            <div className="rounded-2xl bg-white border border-line p-3 space-y-2">
              <p className="font-black text-content">図で 見てみよう</p>
              <HintContent help={help} />
            </div>
          )}
          {extra}
        </div>
      )}

      <div className="fixed bottom-0 inset-x-0 glass-bar glass-bottom p-3 z-30">
        <div className="max-w-6xl mx-auto flex items-center justify-end gap-3">
          {!res ? (
            <button onClick={submit} disabled={!ready} data-accent={accent} className="nm-primary min-h-[60px] min-w-[200px] px-10 text-xl font-black">
              {label}
            </button>
          ) : (
            <button onClick={onNext} data-accent={accent} className="nm-primary min-h-[60px] min-w-[200px] px-8 text-xl font-black inline-flex items-center justify-center gap-2">
              {nextLabel} <ArrowRight />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
