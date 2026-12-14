/**
 * 学級ポータルのカタログ（learning-app-kit の src/catalog/timss4.ts）を書き出す。
 * 正本は src/content/skills.ts（スキル）と 問題の diagnose（まちがいの型）。
 *   npm run catalog > ../learning-app-kit/src/catalog/timss4.ts
 */
import { SKILLS, MATH_MODULES, SCI_MODULES } from '../src/content/skills';
import { SCI_ITEMS } from '../src/content/sci';
import { MATH_GENERATORS } from '../src/content/math';
import { makeRng } from '../src/lib/rng';
import { MISS, missLabel } from '../src/lib/missTypes';
import type { Item } from '../src/content/types';

const miss = new Map<string, Set<string>>();
const add = (it: Item) => {
  for (const d of it.diagnose ?? []) {
    if (!miss.has(d.miss)) miss.set(d.miss, new Set());
    miss.get(d.miss)!.add(it.skillId);
  }
};
SCI_ITEMS.forEach(add);
for (const [, gen] of Object.entries(MATH_GENERATORS)) {
  const rng = makeRng(20261214);
  for (const lv of [1, 2, 3] as const) for (let i = 0; i < 400; i++) add(gen(lv, rng));
}

const mods = (subject: 'math' | 'sci', table: Record<string, string>, prefix: string) =>
  Object.entries(table).map(([id, title]) => ({
    module_id: id,
    title: `${prefix}${title}`,
    skills: SKILLS.filter((s) => s.subject === subject && s.module === id).map((s) => ({
      skill_id: s.id, label: s.label, desc: s.desc, answer_kind: 'mixed',
    })),
  }));

const modules = [...mods('math', MATH_MODULES, '算数・'), ...mods('sci', SCI_MODULES, '理科・')];
const keys = [...miss.keys()].sort((a, b) => Object.keys(MISS).indexOf(a) - Object.keys(MISS).indexOf(b));
const catalog = {
  app_id: 'timss4',
  title: 'TIMSS たいさく（小4 算数・理科）',
  subject: '算数・理科',
  grade: 4,
  url: 'https://timss2026taisaku.vercel.app',
  generated_at: new Date().toISOString().slice(0, 10),
  skill_count: modules.reduce((n, m) => n + m.skills.length, 0),
  modules,
  misconceptions: keys.map((k) => ({ code: k, label: missLabel(k), skills: [...miss.get(k)!].sort() })),
};

process.stdout.write(`/**
 * 自動生成されたカタログ: ${catalog.title}
 *
 * 手で編集しないこと。アプリ側の src/content/skills.ts と問題の diagnose が正本で、
 * timss2026taisaku の \`npm run catalog\` で再生成する。
 */
import type { AppCatalog } from './types.js';

export const timss4: AppCatalog = ${JSON.stringify(catalog, null, 2)};
`);
