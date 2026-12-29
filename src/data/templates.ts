import type { PlanExercise, Progression, WorkoutTemplate } from '../types';

type Row = [exerciseId: string, repLow: number, repHigh: number, restSec: number, progression: Progression, note?: string];

function build(id: string, name: string, subtitle: string, rows: Row[]): WorkoutTemplate {
  const exercises: PlanExercise[] = rows.map(([exerciseId, repLow, repHigh, restSec, progression, note], i) => ({
    id: `${id}-${i + 1}`,
    exerciseId,
    repLow,
    repHigh,
    restSec,
    progression,
    ...(note ? { note } : {}),
  }));
  return { id, name, subtitle, exercises };
}

/** 按备忘录截图预置的分化模板；动作顺序、次数区间、休息、进阶策略均来自截图 */
export const TEMPLATES: WorkoutTemplate[] = [
  build('t-chest-a', '胸 A', '卧推 / 上斜 / 夹胸 / 下胸 / 上胸', [
    ['bench-press', 5, 10, 120, 'reps'],
    ['smith-incline', 8, 12, 60, 'reps'],
    ['pec-deck', 12, 15, 30, 'reps'],
    ['machine-lower-chest', 8, 12, 60, 'weight'],
    ['machine-upper-chest-single', 8, 12, 60, 'reps', '单手重量'],
  ]),

  build('t-chest-b', '胸 B', '哑铃卧推 / 上斜 / 哑铃夹胸 / 下胸 / 上胸', [
    ['dumbbell-press', 5, 10, 120, 'reps', '单手重量'],
    ['smith-incline', 8, 12, 60, 'reps'],
    ['incline-dumbbell-fly', 12, 15, 60, 'reps'],
    ['machine-lower-chest', 8, 12, 60, 'reps'],
    ['machine-upper-chest-single', 8, 12, 60, 'reps'],
  ]),

  build('t-back-a', '背 A', '引体 / 器械划船 / 下压 / 单手下拉 / T 杠划船', [
    ['pull-up', 8, 15, 120, 'reps', '力竭'],
    ['machine-row-both', 10, 12, 60, 'weight'],
    ['narrow-pushdown-machine', 12, 15, 60, 'reps'],
    ['cable-single-pulldown', 10, 12, 60, 'reps'],
    ['t-bar-row', 10, 12, 60, 'reps'],
  ]),

  build('t-back-b', '背 B', '下拉 / 划船 / 下压 / 大剪刀 / 单手划船', [
    ['narrow-neutral-pulldown', 10, 12, 60, 'reps'],
    ['cable-row', 10, 12, 60, 'reps'],
    ['narrow-pushdown-machine', 12, 15, 60, 'reps'],
    ['big-scissor', 10, 12, 60, 'reps'],
    ['machine-row-single', 8, 12, 60, 'weight', '单手重量'],
  ]),

  build('t-shoulder-a', '肩 A', '俯身飞鸟 / 推肩 / 侧平举 / 后束 / 器械推肩 / 器械侧平举', [
    ['bent-over-dumbbell-fly', 12, 16, 30, 'reps'],
    ['dumbbell-shoulder-press', 8, 12, 60, 'weight'],
    ['dumbbell-lateral-raise', 12, 16, 60, 'reps', '降重到 7.5'],
    ['rear-delt-fly', 12, 16, 60, 'reps', '减一片递减'],
    ['machine-shoulder-press', 8, 12, 60, 'reps'],
    ['machine-lateral-raise', 12, 15, 60, 'reps'],
  ]),

  build('t-shoulder-b', '肩 B', '后束 / 推肩 / 侧平举', [
    ['single-rear-delt', 12, 15, 60, 'reps'],
    ['smith-shoulder-press', 8, 12, 60, 'reps'],
    ['dumbbell-lateral-raise', 12, 16, 60, 'reps'],
    ['rear-delt-fly', 12, 16, 60, 'reps'],
    ['machine-shoulder-press', 8, 12, 60, 'reps'],
    ['machine-lateral-raise', 12, 15, 60, 'reps'],
  ]),

  build('t-legs', '腿', '深蹲 / 腿屈伸 / 腿弯举 / 腿举 / 内收肌', [
    ['machine-squat', 5, 10, 120, 'reps'],
    ['leg-extension', 10, 15, 60, 'reps', '休息 30s 再继续做'],
    ['leg-curl', 10, 12, 60, 'reps'],
    ['leg-press', 10, 12, 60, 'reps'],
    ['adductor', 12, 15, 60, 'reps'],
  ]),

  build('t-arms', '手臂', '二头 / 三头 交替', [
    ['incline-dumbbell-curl', 8, 12, 60, 'reps'],
    ['dumbbell-triceps', 10, 12, 60, 'weight'],
    ['preacher-single-curl', 8, 12, 60, 'reps'],
    ['barbell-triceps', 8, 12, 60, 'reps'],
    ['cable-curl', 8, 12, 60, 'reps'],
    ['cable-pushdown', 8, 13, 60, 'reps'],
  ]),
];
