import React from 'react';
import type { Answer } from '../../content/types';
import type { Resp } from '../../lib/grade';
import { ChoiceAns, MultiAns } from './ChoiceAns';
import { NumberAns } from './NumberAns';
import { SlotsAns } from './SlotsAns';
import { OrderAns } from './OrderAns';
import { SortAns } from './SortAns';
import { RulerAns } from './RulerAns';
import { GraphAns } from './GraphAns';

/** 答え方（8種類）に合わせた 部品を 出す */
export const AnswerView: React.FC<{ a: Answer; r: Resp; set: (r: Resp) => void; locked: boolean; reveal?: boolean }> = ({ a, r, set, locked, reveal }) => {
  const p = { set, locked, reveal };
  switch (a.kind) {
    case 'choice': return r.kind === 'choice' ? <ChoiceAns a={a} r={r} {...p} /> : null;
    case 'multi': return r.kind === 'multi' ? <MultiAns a={a} r={r} {...p} /> : null;
    case 'number': return r.kind === 'number' ? <NumberAns a={a} r={r} {...p} /> : null;
    case 'slots': return r.kind === 'slots' ? <SlotsAns a={a} r={r} {...p} /> : null;
    case 'order': return r.kind === 'order' ? <OrderAns a={a} r={r} {...p} /> : null;
    case 'sort': return r.kind === 'sort' ? <SortAns a={a} r={r} {...p} /> : null;
    case 'ruler': return r.kind === 'ruler' ? <RulerAns a={a} r={r} {...p} /> : null;
    case 'graph': return r.kind === 'graph' ? <GraphAns a={a} r={r} {...p} /> : null;
  }
};
