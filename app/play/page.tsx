"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Check, X, ChevronLeft } from "lucide-react";
import NumericPad from "@/components/NumericPad";
import Figure from "@/components/Figure";
import SortTask from "@/components/SortTask";
import { useGameStore } from "@/lib/store";
import { startSession, submitAnswer, finishSession } from "@/lib/api";
import { celebrate, playCoin, playCorrect, playWrong } from "@/lib/effects";
import type { QuizMode, QuizQuestion, SubmitAnswerResult } from "@/lib/types";

function PlayInner() {
  const router = useRouter();
  const params = useSearchParams();
  const mode = (params.get("mode") as QuizMode) || "challenge";

  const applySubmit = useGameStore((s) => s.applySubmit);
  const applyFinish = useGameStore((s) => s.applyFinish);
  const soundOn = useGameStore((s) => s.soundOn);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [index, setIndex] = useState(0);

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [numValue, setNumValue] = useState("");
  const [sortOrder, setSortOrder] = useState<(number | string)[]>([]);
  const [phase, setPhase] = useState<"answering" | "feedback">("answering");
  const [result, setResult] = useState<SubmitAnswerResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [coinFx, setCoinFx] = useState<number | null>(null);

  const startedAt = useRef<number>(Date.now());

  useEffect(() => {
    let alive = true;
    setLoading(true);
    startSession(mode)
      .then((r) => {
        if (!alive) return;
        setSessionId(r.session_id);
        setQuestions(r.questions);
        setLoading(false);
        startedAt.current = Date.now();
      })
      .catch((e) => {
        console.error(e);
        if (alive) {
          setError("もんだいをよみこめませんでした");
          setLoading(false);
        }
      });
    return () => {
      alive = false;
    };
  }, [mode]);

  const q = questions[index];
  const total = questions.length;

  // 並べ替え問題の図情報
  const sortSpec =
    q && q.format === "interactive"
      ? ((q.assets as any)?.figure as
          | { tiles: (number | string)[]; direction: "asc" | "desc"; unit?: string }
          | undefined)
      : undefined;

  // 問題が変わったら並べ替えの初期順をセット
  useEffect(() => {
    if (sortSpec) setSortOrder([...sortSpec.tiles]);
  }, [q?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSubmit = useCallback(async () => {
    if (!q || !sessionId || submitting) return;
    const response =
      q.format === "mc"
        ? { option_id: selectedOption }
        : q.format === "interactive"
          ? { order: sortOrder }
          : { value: Number(numValue) };
    if (q.format === "mc" && selectedOption == null) return;
    if (q.format !== "mc" && q.format !== "interactive" && numValue === "") return;

    setSubmitting(true);
    try {
      const timeMs = Date.now() - startedAt.current;
      const r = await submitAnswer(sessionId, q.id, response, timeMs);
      applySubmit(r);
      setResult(r);
      setPhase("feedback");
      if (r.is_correct) {
        playCorrect(soundOn);
        setCoinFx(r.coins_awarded);
        setTimeout(() => playCoin(soundOn), 150);
        if (r.coins_awarded >= 20) celebrate();
      } else {
        playWrong(soundOn);
      }
    } catch (e) {
      console.error(e);
      setError("こたえをおくれませんでした");
    } finally {
      setSubmitting(false);
    }
  }, [q, sessionId, submitting, selectedOption, numValue, sortOrder, applySubmit, soundOn]);

  const onNext = useCallback(async () => {
    if (index + 1 < total) {
      setIndex((i) => i + 1);
      setSelectedOption(null);
      setNumValue("");
      setSortOrder([]);
      setResult(null);
      setCoinFx(null);
      setPhase("answering");
      startedAt.current = Date.now();
      return;
    }
    // 最後の問題 → セッション集計
    if (!sessionId) return;
    try {
      const fin = await finishSession(sessionId);
      applyFinish(fin);
      sessionStorage.setItem("lastResult", JSON.stringify(fin));
      router.replace("/result");
    } catch (e) {
      console.error(e);
      setError("けっかをまとめられませんでした");
    }
  }, [index, total, sessionId, applyFinish, router]);

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="text-center">
          <div className="text-5xl animate-spin">⏳</div>
          <p className="mt-3 font-bold text-indigo-700">もんだいをじゅんびちゅう…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="text-5xl">😢</div>
        <p className="font-bold text-slate-600">{error}</p>
        <button onClick={() => router.replace("/")} className="btn-primary">
          ホームにもどる
        </button>
      </div>
    );
  }

  if (!q) return null;

  const correct = result?.is_correct;

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-5 py-4">
      {/* ヘッダー: 進捗 */}
      <div className="flex items-center gap-3">
        <button onClick={() => router.replace("/")} className="rounded-full bg-white/70 p-2 shadow">
          <ChevronLeft size={20} />
        </button>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-white/70">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-violet-500 transition-all"
            style={{ width: `${((index + (phase === "feedback" ? 1 : 0)) / total) * 100}%` }}
          />
        </div>
        <span className="text-sm font-extrabold text-slate-500 tabular-nums">
          {index + 1}/{total}
        </span>
      </div>

      {/* 問題カード */}
      <AnimatePresence mode="wait">
        <motion.div
          key={q.id}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          className="mt-5 rounded-3xl bg-white p-6 shadow-[0_8px_30px_-12px_rgba(15,23,42,0.18)] ring-1 ring-slate-100"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500">
              第 {index + 1} もん
            </span>
            <span className="flex gap-0.5" aria-label={`むずかしさ ${q.difficulty}`}>
              {Array.from({ length: 3 }).map((_, i) => (
                <span key={i} className={i < q.difficulty ? "text-amber-400" : "text-slate-200"}>★</span>
              ))}
            </span>
          </div>
          <p className="whitespace-pre-wrap text-xl font-semibold leading-relaxed tracking-wide text-slate-800">
            {q.stem_ja}
          </p>
          {q.assets ? <Figure spec={q.assets} /> : null}
        </motion.div>
      </AnimatePresence>

      {/* 解答エリア */}
      <div className="mt-5 flex-1">
        {q.format === "mc" ? (
          <div className="grid gap-3">
            {q.options.map((o) => {
              const isSel = selectedOption === o.id;
              const showCorrect = phase === "feedback" && result?.correct_option_id === o.id;
              const showWrong = phase === "feedback" && isSel && !correct;
              return (
                <button
                  key={o.id}
                  disabled={phase === "feedback"}
                  onClick={() => setSelectedOption(o.id)}
                  className={`flex items-center gap-3 rounded-2xl border-2 bg-white px-4 py-4 text-left text-lg font-bold shadow-sm transition-all ${
                    showCorrect
                      ? "border-emerald-400 bg-emerald-50"
                      : showWrong
                        ? "border-rose-400 bg-rose-50"
                        : isSel
                          ? "border-indigo-400 bg-indigo-50 scale-[1.01]"
                          : "border-transparent"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm ${
                      isSel ? "bg-indigo-500 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {o.label}
                  </span>
                  <span className="flex-1 text-slate-800">{o.body_ja}</span>
                  {showCorrect && <Check className="text-emerald-500" />}
                  {showWrong && <X className="text-rose-500" />}
                </button>
              );
            })}
          </div>
        ) : q.format === "interactive" ? (
          <SortTask
            order={sortOrder}
            setOrder={setSortOrder}
            direction={sortSpec?.direction ?? "asc"}
            unit={sortSpec?.unit}
            disabled={phase === "feedback"}
          />
        ) : (
          <NumericPad
            value={numValue}
            onChange={setNumValue}
            unit={q.unit}
            disabled={phase === "feedback"}
          />
        )}
      </div>

      {/* コイン演出 */}
      <div className="pointer-events-none relative h-0">
        <AnimatePresence>
          {coinFx != null && (
            <motion.div
              key="coinfx"
              initial={{ opacity: 0, y: 10, scale: 0.8 }}
              animate={{ opacity: 1, y: -40, scale: 1.2 }}
              exit={{ opacity: 0 }}
              className="absolute bottom-2 left-1/2 -translate-x-1/2 text-2xl font-extrabold text-amber-500"
            >
              +{coinFx} 🪙
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* フッター: 解答/フィードバック */}
      <div className="sticky bottom-0 mt-4 pb-4 pt-2">
        {phase === "answering" ? (
          <button
            onClick={onSubmit}
            disabled={
              submitting ||
              (q.format === "mc"
                ? selectedOption == null
                : q.format === "interactive"
                  ? false
                  : numValue === "")
            }
            className="btn-primary w-full text-lg"
          >
            こたえる
          </button>
        ) : (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className={`rounded-3xl p-4 ${correct ? "bg-emerald-50" : "bg-rose-50"}`}
          >
            <div className="flex items-center gap-2">
              <span className="text-2xl">{correct ? "🎉" : "💪"}</span>
              <span className={`font-extrabold ${correct ? "text-emerald-700" : "text-rose-600"}`}>
                {correct ? "せいかい！" : "おしい！もう一度かくにんしよう"}
              </span>
              {correct && result && result.streak_bonus > 0 && (
                <span className="pill ml-auto bg-amber-100 text-amber-700">
                  🔥 れんぞくボーナス +{result.streak_bonus}
                </span>
              )}
            </div>
            {result?.solution_ja && (
              <p className="mt-2 text-sm font-bold text-slate-600">かいせつ：{result.solution_ja}</p>
            )}
            <button onClick={onNext} className="btn-primary mt-3 w-full text-lg">
              {index + 1 < total ? "つぎへ →" : "けっかをみる 🏁"}
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default function PlayPage() {
  return (
    <Suspense fallback={<div className="flex min-h-dvh items-center justify-center text-4xl">⏳</div>}>
      <PlayInner />
    </Suspense>
  );
}
