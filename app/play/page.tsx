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
import { playCorrect, playWrong } from "@/lib/effects";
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
        <p className="text-[var(--color-ink-2)]">問題を準備しています…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-[var(--color-ink-2)]">{error}</p>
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
        <button
          onClick={() => router.replace("/")}
          aria-label="やめる"
          className="rounded-full p-2 text-[var(--color-ink-2)] transition-colors hover:bg-[#ececef]"
        >
          <ChevronLeft size={22} />
        </button>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--color-line)]">
          <div
            className="h-full rounded-full bg-[var(--color-accent)] transition-all"
            style={{ width: `${((index + (phase === "feedback" ? 1 : 0)) / total) * 100}%` }}
          />
        </div>
        <span className="text-sm font-medium tabular-nums text-[var(--color-ink-2)]">
          {index + 1} / {total}
        </span>
      </div>

      {/* 問題カード */}
      <AnimatePresence mode="wait">
        <motion.div
          key={q.id}
          initial={{ opacity: 0, x: 28 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -28 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="card mt-5 p-6"
        >
          <p className="whitespace-pre-wrap text-xl font-semibold leading-relaxed text-[var(--color-ink)]">
            {q.stem_ja}
          </p>
          {q.assets ? <Figure spec={q.assets} /> : null}
        </motion.div>
      </AnimatePresence>

      {/* 解答エリア */}
      <div className="mt-5 flex-1">
        {q.format === "mc" ? (
          <div className="grid gap-2.5">
            {q.options.map((o, i) => {
              const isSel = selectedOption === o.id;
              const showCorrect = phase === "feedback" && result?.correct_option_id === o.id;
              const showWrong = phase === "feedback" && isSel && !correct;
              return (
                <motion.button
                  key={o.id}
                  disabled={phase === "feedback"}
                  onClick={() => setSelectedOption(o.id)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.06, duration: 0.3 }}
                  whileTap={{ scale: phase === "feedback" ? 1 : 0.98 }}
                  className={`flex items-center gap-3 rounded-2xl border bg-white px-4 py-4 text-left text-lg font-medium transition-colors ${
                    showCorrect
                      ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)] shadow-[0_0_0_3px_var(--color-accent-soft)]"
                      : showWrong
                        ? "border-[var(--color-line-2)] bg-[#fafafa]"
                        : isSel
                          ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)]"
                          : "border-[var(--color-line)]"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                      isSel || showCorrect
                        ? "bg-[var(--color-accent)] text-white"
                        : "bg-[#f0f0f3] text-[var(--color-ink-2)]"
                    }`}
                  >
                    {o.label}
                  </span>
                  <span className="flex-1 text-[var(--color-ink)]">{o.body_ja}</span>
                  {showCorrect && <Check size={20} className="text-[var(--color-accent)]" />}
                  {showWrong && <X size={20} className="text-[var(--color-ink-3)]" />}
                </motion.button>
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
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="card p-5"
          >
            <div className="flex items-center gap-2">
              {correct ? (
                <Check size={20} className="text-[var(--color-accent)]" />
              ) : (
                <X size={20} className="text-[var(--color-ink-3)]" />
              )}
              <span className="font-semibold text-[var(--color-ink)]">
                {correct ? "正解" : "ざんねん"}
              </span>
              {correct && coinFx != null && (
                <span className="ml-auto text-sm font-medium text-[var(--color-ink-2)] tabular-nums">
                  +{coinFx}
                </span>
              )}
            </div>
            {result?.solution_ja && (
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-ink-2)]">
                {result.solution_ja}
              </p>
            )}
            <button onClick={onNext} className="btn-primary mt-4 w-full text-lg">
              {index + 1 < total ? "つぎへ" : "けっかを見る"}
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
