/**
 * 問題データのまとめ（算数のジェネレーター・知るカード・見本・理科の問題）。
 * 起動を軽くするため、ここは `lib/contentLoader.ts` が動的 import で別のチャンクとして読みこむ。
 * 画面は静的に import しない（`content()` を通して使う）。検査（scripts/verify-items.ts）は直接 import してよい。
 */
export { generateMath } from './math';
export { MATH_CARDS, MATH_EXAMPLES } from './math/cards';
export { SCI_ITEMS, SCI_CARDS, SCI_EXAMPLES } from './sci';
