import { findExercise } from '../data/exercises';
import type { Session } from '../types';
import { parseKey } from '../utils/date';

export type Metric = 'weight' | 'oneRm' | 'volume' | 'reps';

export const METRIC_OPTIONS: { key: Metric; label: string; unit: string }[] = [
  { key: 'weight', label: '最大重量', unit: 'kg' },
  { key: 'oneRm', label: '估算 1RM', unit: 'kg' },
  { key: 'volume', label: '训练容量', unit: 'kg' },
  { key: 'reps', label: '最多次数', unit: '次' },
];

export interface TrendPoint {
  ts: number;
  value: number;
  sessionId: string;
}

/** 体重记录按日期升序；键为 YYYY-MM-DD */
export function weightSeries(weights: Record<string, number>): TrendPoint[] {
  return Object.entries(weights)
    .map(([date, value]) => ({ ts: parseKey(date).getTime(), value, sessionId: date }))
    .sort((a, b) => a.ts - b.ts);
}

/** Epley 公式：1RM ≈ 重量 × (1 + 次数 / 30) */
export function estimate1RM(weight: number, reps: number): number {
  return weight * (1 + reps / 30);
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

/**
 * 某个动作在历史训练里的指标序列，按时间升序，一次训练一个点。
 * - weight：该次训练的最大重量
 * - oneRm：该次训练里最高的估算 1RM
 * - volume：该次训练的总容量（重量 × 次数，单边动作 ×2，+N 附加次数计入）
 * 只统计打了 ✓ 的组（预填但没做的组不算）；自重/无重量组（weight = 0）不参与。
 */
export function exerciseSeries(sessions: Session[], exerciseId: string, metric: Metric): TrendPoint[] {
  const points: TrendPoint[] = [];
  for (const s of sessions) {
    // 同一动作在一次训练里可能加了两次，要合并统计
    const sets = s.exercises
      .filter((e) => e.exerciseId === exerciseId)
      .flatMap((e) => e.sets)
      .filter((x) => x.done && x.reps > 0 && (metric === 'reps' || x.weight > 0));
    if (sets.length === 0) continue;

    const ex = findExercise(exerciseId);
    const mult = ex?.unilateral ? 2 : 1;

    let value = 0;
    if (metric === 'reps') {
      value = Math.max(...sets.map((x) => x.reps + (x.extraReps ?? 0)));
    } else if (metric === 'weight') {
      value = Math.max(...sets.map((x) => x.weight));
    } else if (metric === 'oneRm') {
      value = Math.max(
        ...sets.map((x) => estimate1RM(x.weight, x.reps + (x.extraReps ?? 0)))
      );
    } else {
      value = sets.reduce((sum, x) => sum + x.weight * (x.reps + (x.extraReps ?? 0)) * mult, 0);
    }
    points.push({ ts: s.startedAt, value: round1(value), sessionId: s.id });
  }
  return points.sort((a, b) => a.ts - b.ts);
}
