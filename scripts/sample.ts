/** 問題を数こ出して目で見る：npx tsx scripts/sample.ts wn-place 2 6 */
import { MATH_GENERATORS } from '../src/content/math';
import { makeRng } from '../src/lib/rng';
import { answerText } from '../src/lib/grade';

const [skill = 'wn-place', lv = '2', cnt = '8'] = process.argv.slice(2);
const r = makeRng(Date.now() % 100000);
for (let i = 0; i < Number(cnt); i++) {
  const it = MATH_GENERATORS[skill]!(Number(lv) as 1 | 2 | 3, r);
  console.log(`[${it.id}] ${it.cog}${it.context ? '' : '·'} ${it.stem}${it.figure ? ` <${it.figure.type}${it.figure.type === 'svg' ? ':' + it.figure.name : ''}>` : ''}`);
  const a = it.answer;
  if (a.kind === 'choice' || a.kind === 'multi') console.log('   ', a.choices.map((c, j) => (a.kind === 'choice' ? j === a.correct : (a.correct as number[]).includes(j)) ? `*${c}` : c).join(' | '));
  else if (a.kind === 'slots') console.log('   ', a.template, a.cards.join(' '));
  console.log('   =>', answerText(a), '||', it.explain);
}
