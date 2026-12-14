/** 学級ポータルから読めた「わすれかけ」（このアプリのぶん）。名乗っていない・体験中・読めないときは空 */
import { useDueSkills } from 'learning-app-kit/react';
import type { DueKind } from 'learning-app-kit/sync';
import { PORTAL } from './portal';
import { APP_ID } from '../services/progressRepository';
import { useStudent } from './useStudent';

export function useDue(): { serverDue: string[]; kinds: Record<string, DueKind> } {
  const student = useStudent();
  const d = useDueSkills(PORTAL, student?.studentId);
  const mine = d.due.filter((x) => x.app_id === APP_ID);
  return { serverDue: mine.map((x) => x.skill_id), kinds: Object.fromEntries(mine.map((x) => [x.skill_id, x.kind])) };
}
