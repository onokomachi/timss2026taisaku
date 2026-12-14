/**
 * 式の文字列を安全に計算する（ドラッグで□に入れたカードの採点・検査に使う）。
 * 使える記号：数字・小数点・＋－×÷（全角も可）・かっこ。eval は使わない。
 */

export function normalizeExpr(s: string): string {
  return s
    .replace(/\s+/g, '')
    .replace(/[＋]/g, '+')
    .replace(/[－−]/g, '-')
    .replace(/[×＊]/g, '*')
    .replace(/[÷／]/g, '/')
    .replace(/[＝]/g, '=')
    .replace(/[（]/g, '(')
    .replace(/[）]/g, ')');
}

/** 式を計算する。書けない形（0はじまりの数・ゼロでわる・記号ならび）は null */
export function evalExpr(raw: string): number | null {
  const s = normalizeExpr(raw);
  if (!s || !/^[0-9.+\-*/()]+$/.test(s)) return null;
  let i = 0;
  let bad = false;
  const peek = () => s[i];
  const num = (): number => {
    const m = /^\d+(\.\d+)?/.exec(s.slice(i));
    if (!m) { bad = true; return NaN; }
    const t = m[0];
    // 0はじまりの2けた以上（05）は数として書かない
    if (t.length > 1 && t[0] === '0' && t[1] !== '.') bad = true;
    i += t.length;
    return Number(t);
  };
  const factor = (): number => {
    if (peek() === '(') {
      i++;
      const v = expr();
      if (peek() !== ')') { bad = true; return NaN; }
      i++;
      return v;
    }
    return num();
  };
  const term = (): number => {
    let v = factor();
    while (peek() === '*' || peek() === '/') {
      const op = s[i++];
      const b = factor();
      if (op === '*') v *= b;
      else { if (b === 0) { bad = true; return NaN; } v /= b; }
    }
    return v;
  };
  const expr = (): number => {
    let v = term();
    while (peek() === '+' || peek() === '-') {
      const op = s[i++];
      const b = term();
      v = op === '+' ? v + b : v - b;
    }
    return v;
  };
  const v = expr();
  if (bad || i !== s.length || !Number.isFinite(v)) return null;
  return v;
}

const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;

/** 「A ＝ B」「A ÷ B ＝ Q あまり R」が成り立つか */
export function checkEquation(raw: string): boolean {
  const s = normalizeExpr(raw);
  const rem = /^(\d+)\/(\d+)=(\d+)あまり(\d+)$/.exec(s);
  if (rem) {
    const [a, b, q, r] = [Number(rem[1]), Number(rem[2]), Number(rem[3]), Number(rem[4])];
    return b > 0 && Math.floor(a / b) === q && a % b === r;
  }
  const parts = s.split('=');
  if (parts.length < 2) return false;
  const vals = parts.map((p) => evalExpr(p));
  if (vals.some((v) => v === null)) return false;
  return vals.every((v) => close(v!, vals[0]!));
}
