import { findExercise } from '../data/exercises';
import type { Session, SessionExercise, WorkoutTemplate, WorkoutSet } from '../types';
import { uid } from '../utils/id';

function emptySets(n: number): WorkoutSet[] {
  return Array.from({ length: n }, () => ({ id: uid(), weight: 0, reps: 0, done: false }));
}

/** 从模板创建一次训练草稿 */
export function createSessionFromTemplate(template: WorkoutTemplate): Session {
  return {
    id: uid(),
    templateId: template.id,
    templateName: template.name,
    startedAt: Date.now(),
    exercises: template.exercises.map((pe) => ({
      id: uid(),
      exerciseId: pe.exerciseId,
      planExerciseId: pe.id,
      repLow: pe.repLow,
      repHigh: pe.repHigh,
      restSec: pe.restSec,
      progression: pe.progression,
      note: pe.note,
      sets: emptySets(pe.targetSets ?? 4),
    })),
  };
}

/**
 * 用同一模板最近一次训练的数据预填本次草稿：
 * 重量/次数直接带出来，全部视为「未完成」，用户只需微调后逐组勾选。
 */
export function prefillFromLast(session: Session, history: Session[]): Session {
  const last = history
    .filter((s) => s.templateId === session.templateId && s.id !== session.id)
    .sort((a, b) => b.startedAt - a.startedAt)[0];
  if (!last) return session;

  return {
    ...session,
    exercises: session.exercises.map((se) => {
      const prev = last.exercises.find((p) => p.exerciseId === se.exerciseId);
      if (!prev) return se;
      // 组数取「模板默认组数」和「上次实际组数」的较大者，不足的补空组
      const target = Math.max(se.sets.length, prev.sets.length);
      const sets: WorkoutSet[] = prev.sets.map((ps) => ({
        id: uid(),
        weight: ps.weight,
        reps: ps.reps,
        ...(ps.extraReps ? { extraReps: ps.extraReps } : {}),
        done: false,
      }));
      while (sets.length < target) sets.push({ id: uid(), weight: 0, reps: 0, done: false });
      return { ...se, sets };
    }),
  };
}

/** 容量：重量 × 次数，单边动作 ×2；+N 附加次数也计入 */
export function setVolume(se: SessionExercise, s: WorkoutSet): number {
  const func = findExercise(se.exerciseId);
  const mult = func?.unilateral ? 2 : 1;
  return s.weight * (s.reps + (s.extraReps ?? 0)) * mult;
}

export function sessionVolume(session: Session): number {
  let total = 0;
  for (const se of session.exercises) {
    for (const s of se.sets) {
      if (s.done) total += setVolume(se, s);
    }
  }
  return total;
}

export function completedSetCount(session: Session): number {
  return session.exercises.reduce((n, se) => n + se.sets.filter((s) => s.done).length, 0);
}

export function totalSetCount(session: Session): number {
  return session.exercises.reduce((n, se) => n + se.sets.length, 0);
}
