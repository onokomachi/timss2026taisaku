"use client";

import confetti from "canvas-confetti";

export function celebrate() {
  confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 }, scalar: 0.9 });
}

export function bigCelebrate() {
  const end = Date.now() + 800;
  const colors = ["#fbbf24", "#34d399", "#60a5fa", "#f472b6"];
  (function frame() {
    confetti({ particleCount: 4, angle: 60, spread: 55, origin: { x: 0 }, colors });
    confetti({ particleCount: 4, angle: 120, spread: 55, origin: { x: 1 }, colors });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}

// 軽量な効果音（WebAudio で生成、アセット不要）
let ctx: AudioContext | null = null;
function tone(freq: number, durationMs: number, type: OscillatorType = "sine", when = 0) {
  if (typeof window === "undefined") return;
  try {
    ctx = ctx ?? new (window.AudioContext || (window as any).webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    o.connect(g);
    g.connect(ctx.destination);
    const t = ctx.currentTime + when;
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(0.2, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + durationMs / 1000);
    o.start(t);
    o.stop(t + durationMs / 1000);
  } catch {
    /* noop */
  }
}

export function playCorrect(enabled: boolean) {
  if (!enabled) return;
  tone(660, 120, "sine", 0);
  tone(880, 160, "sine", 0.1);
}

export function playWrong(enabled: boolean) {
  if (!enabled) return;
  tone(200, 220, "sawtooth", 0);
}

export function playCoin(enabled: boolean) {
  if (!enabled) return;
  tone(988, 80, "square", 0);
  tone(1319, 120, "square", 0.07);
}
