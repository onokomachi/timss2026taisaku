/** 種つきの乱数。ジェネレーターは (level, rng) だけで問題を作る（検査で同じ種から同じ問題が出る）。 */
export interface Rng {
  next(): number;
  /** a 以上 b 以下の整数 */
  int(a: number, b: number): number;
  pick<T>(a: readonly T[]): T;
  shuffle<T>(a: readonly T[]): T[];
  chance(p: number): boolean;
  /** 重ならずに n こ */
  sample<T>(a: readonly T[], n: number): T[];
}

export function makeRng(seed: number): Rng {
  let s = seed >>> 0;
  const next = () => {
    // mulberry32
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r: Rng = {
    next,
    int: (a, b) => a + Math.floor(next() * (b - a + 1)),
    pick: (a) => a[Math.floor(next() * a.length)]!,
    shuffle: (a) => {
      const x = [...a];
      for (let i = x.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [x[i], x[j]] = [x[j]!, x[i]!];
      }
      return x;
    },
    chance: (p) => next() < p,
    sample: (a, n) => r.shuffle(a).slice(0, n),
  };
  return r;
}

/** 画面で使う、毎回ちがう乱数 */
export function randomRng(): Rng {
  const seed = typeof crypto !== 'undefined' && 'getRandomValues' in crypto
    ? crypto.getRandomValues(new Uint32Array(1))[0]!
    : Math.floor(Math.random() * 4294967296);
  return makeRng(seed);
}
