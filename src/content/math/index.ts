import type { Item } from '../types';
import type { Rng } from '../../lib/rng';
import type { Gen, Lv } from './gen';
import { genFdFraction, genFdDecimal } from './fd';
import { genMsLength, genMsUnits, genMsArea } from './ms';
import { genDtRead, genDtMake, genDtCompare, genDtMulti } from './dt';
import { genGmLines, genGmShapes, genGmSolids } from './gm';
import { genEqMissing, genEqModel, genEqPattern } from './eq';
import { genWnPlace, genWnAddsub, genWnMuldiv, genWnProps, genWnCombine } from './wn';

/** 算数20スキルの問題ジェネレーター（skillId → (level, rng) => Item） */
export const MATH_GENERATORS: Record<string, Gen> = {
  'wn-place': genWnPlace,
  'wn-addsub': genWnAddsub,
  'wn-muldiv': genWnMuldiv,
  'wn-props': genWnProps,
  'wn-combine': genWnCombine,
  'eq-missing': genEqMissing,
  'eq-model': genEqModel,
  'eq-pattern': genEqPattern,
  'fd-fraction': genFdFraction,
  'fd-decimal': genFdDecimal,
  'ms-length': genMsLength,
  'ms-units': genMsUnits,
  'ms-area': genMsArea,
  'gm-lines': genGmLines,
  'gm-shapes': genGmShapes,
  'gm-solids': genGmSolids,
  'dt-read': genDtRead,
  'dt-make': genDtMake,
  'dt-compare': genDtCompare,
  'dt-multi': genDtMulti,
};

export function generateMath(skillId: string, level: Lv, rng: Rng): Item {
  const g = MATH_GENERATORS[skillId];
  if (!g) throw new Error(`算数のジェネレーターが無い: ${skillId}`);
  return g(level, rng);
}
