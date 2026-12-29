import { findExercise } from '../data/exercises';
import type { SessionExercise } from '../types';
import { fmtWeight } from '../utils/format';

/**
 * 按动作的进阶策略给出下一次的重量建议。
 * - 加次（reps）：所有工作组都达到次数区间上限 → 加重一档
 * - 加重（weight）：所有工作组都完成且都在区间内 → 加重一档
 */
export function suggestNextWeight(se: SessionExercise): string | null {
  const done = se.sets.filter((s) => s.done && s.reps > 0);
  if (done.length === 0) return null;

  const ex = findExercise(se.exerciseId);
  const step = ex?.weightStep ?? 2.5;
  const repHigh = se.repHigh ?? (done[0].reps ?? 0);
  const weights = new Set(done.map((s) => s.weight));
  if (weights.size !== 1) return '重量不统一，先固定一个重量再判断进阶';
  const w = done[0].weight;
  if (w === 0) return '自重动作：下次争取总次数超过这次';
  const minReps = Math.min(...done.map((s) => s.reps));
  const maxReps = Math.max(...done.map((s) => s.reps));

  if (minReps >= repHigh) {
    return `所有组都到 ${repHigh} 次上限 → 下次 ${fmtWeight(w)} → ${fmtWeight(w + step)}kg`;
  }
  if (se.progression === 'weight' && maxReps >= repHigh) {
    return `已摸到 ${repHigh} 次上限 → 下次 ${fmtWeight(w)} → ${fmtWeight(w + step)}kg`;
  }
  if (se.progression === 'weight') {
    return `继续 ${fmtWeight(w)}kg，把每组做到 ${repHigh} 次`;
  }
  return `继续 ${fmtWeight(w)}kg，先把每组的次数往 ${repHigh} 次堆`;
}

export function progressionLabel(p: SessionExercise['progression']): string {
  if (p === 'weight') return '加重';
  if (p === 'reps') return '加次';
  return '';
}
