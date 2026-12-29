import type { Exercise } from '../types';

/** 内置动作库，先覆盖健美式分化训练的常用动作，后续支持自定义 */
export const EXERCISES: Exercise[] = [
  // ── 胸 ──
  { id: 'bench-press', name: '卧推', muscle: '胸', equipment: '杠铃', defaultRepLow: 5, defaultRepHigh: 10, defaultRestSec: 120 },
  { id: 'incline-bench', name: '上斜卧推', muscle: '胸', equipment: '杠铃', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 90 },
  { id: 'smith-incline', name: '史密斯上斜', muscle: '胸', equipment: '史密斯', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'dumbbell-press', name: '哑铃卧推', muscle: '胸', equipment: '哑铃', unilateral: true, defaultRepLow: 5, defaultRepHigh: 10, defaultRestSec: 120 },
  { id: 'incline-dumbbell-press', name: '上斜哑铃卧推', muscle: '胸', equipment: '哑铃', unilateral: true, defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 90 },
  { id: 'pec-deck', name: '蝴蝶机夹胸', muscle: '胸', equipment: '器械', defaultRepLow: 12, defaultRepHigh: 15, defaultRestSec: 30 },
  { id: 'machine-lower-chest', name: '固定器械下胸', muscle: '胸', equipment: '器械', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'machine-upper-chest-single', name: '固定器械上胸（单手）', muscle: '胸', equipment: '器械', unilateral: true, defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'cable-crossover', name: '绳索夹胸', muscle: '胸', equipment: '绳索', unilateral: true, defaultRepLow: 12, defaultRepHigh: 15, defaultRestSec: 60 },
  { id: 'dip', name: '双杠臂屈伸', muscle: '胸', equipment: '自重', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 90 },
  { id: 'push-up', name: '俯卧撑', muscle: '胸', equipment: '自重', defaultRepLow: 12, defaultRepHigh: 20, defaultRestSec: 60 },

  // ── 背 ──
  { id: 'narrow-neutral-pulldown', name: '窄对握高位下拉', muscle: '背', equipment: '器械', defaultRepLow: 10, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'lat-pulldown', name: '高位下拉', muscle: '背', equipment: '器械', defaultRepLow: 10, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'machine-pulldown', name: '器械下拉', muscle: '背', equipment: '器械', defaultRepLow: 10, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'cable-row', name: '绳索划船', muscle: '背', equipment: '绳索', defaultRepLow: 10, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'machine-row', name: '固定器械划船', muscle: '背', equipment: '器械', defaultRepLow: 10, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'barbell-row', name: '杠铃划船', muscle: '背', equipment: '杠铃', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 90 },
  { id: 'dumbbell-row', name: '哑铃单臂划船', muscle: '背', equipment: '哑铃', unilateral: true, defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'narrow-pushdown-machine', name: '窄下压固定器械', muscle: '背', equipment: '器械', defaultRepLow: 12, defaultRepHigh: 15, defaultRestSec: 60 },
  { id: 'big-scissor', name: '大剪刀', muscle: '背', equipment: '绳索', unilateral: true, defaultRepLow: 10, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'straight-arm-pulldown', name: '直臂下压', muscle: '背', equipment: '绳索', defaultRepLow: 12, defaultRepHigh: 15, defaultRestSec: 60 },
  { id: 'hyperextension', name: '山羊挺身', muscle: '背', equipment: '自重', defaultRepLow: 12, defaultRepHigh: 20, defaultRestSec: 60 },

  // ── 肩 ──
  { id: 'smith-shoulder-press', name: '史密斯推肩', muscle: '肩', equipment: '史密斯', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'machine-shoulder-press', name: '固定器械推肩', muscle: '肩', equipment: '器械', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'dumbbell-shoulder-press', name: '哑铃推肩', muscle: '肩', equipment: '哑铃', unilateral: true, defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'dumbbell-lateral-raise', name: '哑铃侧平举', muscle: '肩', equipment: '哑铃', unilateral: true, defaultRepLow: 12, defaultRepHigh: 16, defaultRestSec: 60 },
  { id: 'machine-lateral-raise', name: '器械侧平举', muscle: '肩', equipment: '器械', unilateral: true, defaultRepLow: 12, defaultRepHigh: 15, defaultRestSec: 60 },
  { id: 'cable-lateral-raise', name: '绳索侧平举', muscle: '肩', equipment: '绳索', unilateral: true, defaultRepLow: 12, defaultRepHigh: 15, defaultRestSec: 60 },
  { id: 'single-rear-delt', name: '单手后束', muscle: '肩', equipment: '绳索', unilateral: true, defaultRepLow: 12, defaultRepHigh: 15, defaultRestSec: 60 },
  { id: 'rear-delt-fly', name: '后束飞鸟', muscle: '肩', equipment: '器械', defaultRepLow: 12, defaultRepHigh: 16, defaultRestSec: 60 },
  { id: 'face-pull', name: '面拉', muscle: '肩', equipment: '绳索', defaultRepLow: 12, defaultRepHigh: 15, defaultRestSec: 60 },
  { id: 'upright-row', name: '直立划船', muscle: '肩', equipment: '杠铃', defaultRepLow: 10, defaultRepHigh: 15, defaultRestSec: 60 },

  // ── 手臂 ──
  { id: 'incline-dumbbell-curl', name: '上斜哑铃二头', muscle: '手臂', equipment: '哑铃', unilateral: true, defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'preacher-single-curl', name: '牧师凳单手二头弯举', muscle: '手臂', equipment: '哑铃', unilateral: true, defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'cable-curl', name: '绳索二头', muscle: '手臂', equipment: '绳索', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'barbell-curl', name: '杠铃弯举', muscle: '手臂', equipment: '杠铃', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'dumbbell-hammer-curl', name: '哑铃锤式弯举', muscle: '手臂', equipment: '哑铃', unilateral: true, defaultRepLow: 10, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'dumbbell-triceps', name: '哑铃三头', muscle: '手臂', equipment: '哑铃', unilateral: true, defaultRepLow: 10, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'barbell-triceps', name: '杠铃三头', muscle: '手臂', equipment: '杠铃', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'cable-pushdown', name: '绳索三头', muscle: '手臂', equipment: '绳索', defaultRepLow: 8, defaultRepHigh: 13, defaultRestSec: 60 },
  { id: 'overhead-cable-extension', name: '绳索过顶三头', muscle: '手臂', equipment: '绳索', defaultRepLow: 10, defaultRepHigh: 15, defaultRestSec: 60 },
  { id: 'close-grip-bench', name: '窄距卧推', muscle: '手臂', equipment: '杠铃', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 90 },
  { id: 'wrist-curl', name: '腕弯举', muscle: '手臂', equipment: '哑铃', defaultRepLow: 12, defaultRepHigh: 20, defaultRestSec: 45 },

  // ── 腿 / 臀 ──
  { id: 'machine-squat', name: '器械深蹲', muscle: '腿', equipment: '器械', defaultRepLow: 5, defaultRepHigh: 10, defaultRestSec: 120 },
  { id: 'hack-squat', name: '哈克深蹲', muscle: '腿', equipment: '器械', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 90 },
  { id: 'barbell-squat', name: '杠铃深蹲', muscle: '腿', equipment: '杠铃', defaultRepLow: 5, defaultRepHigh: 10, defaultRestSec: 120 },
  { id: 'leg-extension', name: '腿屈伸', muscle: '腿', equipment: '器械', defaultRepLow: 10, defaultRepHigh: 15, defaultRestSec: 60 },
  { id: 'leg-curl', name: '腿弯举', muscle: '腿', equipment: '器械', defaultRepLow: 10, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'leg-press', name: '腿举', muscle: '腿', equipment: '器械', defaultRepLow: 10, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'adductor', name: '内收肌', muscle: '腿', equipment: '器械', defaultRepLow: 12, defaultRepHigh: 15, defaultRestSec: 60 },
  { id: 'romanian-deadlift', name: '罗马尼亚硬拉', muscle: '臀', equipment: '杠铃', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 90 },
  { id: 'hip-thrust', name: '臀推', muscle: '臀', equipment: '杠铃', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 90 },
  { id: 'walking-lunge', name: '箭步蹲', muscle: '腿', equipment: '哑铃', unilateral: true, defaultRepLow: 10, defaultRepHigh: 12, defaultRestSec: 90 },
  { id: 'calf-raise', name: '提踵', muscle: '腿', equipment: '器械', defaultRepLow: 12, defaultRepHigh: 20, defaultRestSec: 45 },

  // ── 核心 ──
  { id: 'crunch', name: '卷腹', muscle: '核心', equipment: '自重', defaultRepLow: 15, defaultRepHigh: 25, defaultRestSec: 45 },
  { id: 'hanging-leg-raise', name: '悬垂举腿', muscle: '核心', equipment: '自重', defaultRepLow: 10, defaultRepHigh: 15, defaultRestSec: 60 },

  // ── 扩展：胸 ──
  { id: 'incline-dumbbell-fly', name: '哑铃上斜夹胸', muscle: '胸', equipment: '哑铃', unilateral: true, defaultRepLow: 12, defaultRepHigh: 15, defaultRestSec: 60 },
  { id: 'smith-bench', name: '史密斯卧推', muscle: '胸', equipment: '史密斯', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 90 },
  { id: 'machine-chest-press', name: '器械推胸', muscle: '胸', equipment: '器械', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'incline-machine-press', name: '上斜器械推胸', muscle: '胸', equipment: '器械', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'dumbbell-fly', name: '哑铃飞鸟', muscle: '胸', equipment: '哑铃', defaultRepLow: 10, defaultRepHigh: 15, defaultRestSec: 60 },
  { id: 'cable-incline-fly', name: '绳索上斜夹胸', muscle: '胸', equipment: '绳索', unilateral: true, defaultRepLow: 12, defaultRepHigh: 15, defaultRestSec: 60 },
  { id: 'decline-bench', name: '下斜卧推', muscle: '胸', equipment: '杠铃', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 90 },

  // ── 扩展：背 ──
  { id: 'machine-row-single', name: '器械单手划船', muscle: '背', equipment: '器械', unilateral: true, defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'machine-row-both', name: '器械划船双手', muscle: '背', equipment: '器械', defaultRepLow: 10, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'cable-single-pulldown', name: '绳索单手下拉（双滑轮龙门架）', muscle: '背', equipment: '绳索', unilateral: true, defaultRepLow: 10, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'pull-up', name: '引体向上', muscle: '背', equipment: '自重', defaultRepLow: 8, defaultRepHigh: 15, defaultRestSec: 120 },
  { id: 'reverse-grip-pulldown', name: '反手高位下拉', muscle: '背', equipment: '器械', defaultRepLow: 10, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 't-bar-row', name: 'T 杠划船', muscle: '背', equipment: '杠铃', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 90 },
  { id: 'single-arm-cable-row', name: '单臂绳索划船', muscle: '背', equipment: '绳索', unilateral: true, defaultRepLow: 10, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'bent-over-dumbbell-row', name: '俯身哑铃划船', muscle: '背', equipment: '哑铃', unilateral: true, defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'deadlift', name: '硬拉', muscle: '背', equipment: '杠铃', defaultRepLow: 3, defaultRepHigh: 6, defaultRestSec: 180 },

  // ── 扩展：肩 ──
  { id: 'bent-over-dumbbell-fly', name: '俯身哑铃飞鸟', muscle: '肩', equipment: '哑铃', unilateral: true, defaultRepLow: 12, defaultRepHigh: 16, defaultRestSec: 30 },
  { id: 'barbell-ohp', name: '杠铃推举', muscle: '肩', equipment: '杠铃', defaultRepLow: 5, defaultRepHigh: 10, defaultRestSec: 120 },
  { id: 'arnold-press', name: '阿诺德推举', muscle: '肩', equipment: '哑铃', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 90 },
  { id: 'front-raise', name: '哑铃前平举', muscle: '肩', equipment: '哑铃', unilateral: true, defaultRepLow: 12, defaultRepHigh: 15, defaultRestSec: 60 },
  { id: 'bent-over-rear-delt', name: '俯身哑铃后束', muscle: '肩', equipment: '哑铃', unilateral: true, defaultRepLow: 12, defaultRepHigh: 16, defaultRestSec: 60 },

  // ── 扩展：手臂 ──
  { id: 'concentration-curl', name: '集中弯举', muscle: '手臂', equipment: '哑铃', unilateral: true, defaultRepLow: 10, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'preacher-curl', name: '牧师凳弯举', muscle: '手臂', equipment: '器械', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'rope-hammer-curl', name: '绳索锤式弯举', muscle: '手臂', equipment: '绳索', defaultRepLow: 10, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'reverse-curl', name: '反握弯举', muscle: '手臂', equipment: '杠铃', defaultRepLow: 10, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'lying-triceps-extension', name: '仰卧臂屈伸', muscle: '手臂', equipment: '杠铃', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'smith-close-grip-bench', name: '史密斯窄距卧推', muscle: '手臂', equipment: '史密斯', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 60 },

  // ── 扩展：腿 / 臀 ──
  { id: 'bulgarian-split-squat', name: '保加利亚分腿蹲', muscle: '腿', equipment: '哑铃', unilateral: true, defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 90 },
  { id: 'stiff-leg-deadlift', name: '直腿硬拉', muscle: '腿', equipment: '杠铃', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 90 },
  { id: 'seated-leg-curl', name: '坐姿腿弯举', muscle: '腿', equipment: '器械', defaultRepLow: 10, defaultRepHigh: 12, defaultRestSec: 60 },
  { id: 'smith-squat', name: '史密斯深蹲', muscle: '腿', equipment: '史密斯', defaultRepLow: 8, defaultRepHigh: 12, defaultRestSec: 90 },
  { id: 'standing-calf-raise', name: '站姿提踵', muscle: '腿', equipment: '器械', defaultRepLow: 12, defaultRepHigh: 20, defaultRestSec: 45 },
  { id: 'seated-calf-raise', name: '坐姿提踵', muscle: '腿', equipment: '器械', defaultRepLow: 12, defaultRepHigh: 20, defaultRestSec: 45 },
  { id: 'hip-abduction', name: '髋外展', muscle: '臀', equipment: '器械', defaultRepLow: 12, defaultRepHigh: 15, defaultRestSec: 60 },

  // ── 扩展：核心 ──
  { id: 'russian-twist', name: '俄罗斯转体', muscle: '核心', equipment: '自重', defaultRepLow: 15, defaultRepHigh: 25, defaultRestSec: 45 },
  { id: 'cable-crunch', name: '绳索卷腹', muscle: '核心', equipment: '绳索', defaultRepLow: 12, defaultRepHigh: 15, defaultRestSec: 60 },
  { id: 'ab-wheel', name: '腹肌轮', muscle: '核心', equipment: '其他', defaultRepLow: 8, defaultRepHigh: 15, defaultRestSec: 60 },
];

export const EXERCISE_BY_ID: Record<string, Exercise> = Object.fromEntries(
  EXERCISES.map((e) => [e.id, e])
);

/** 导入备忘录时遇到库里没有的动作，会动态注册到这里 */
const CUSTOM_EXERCISES: Exercise[] = [];

export function registerCustomExercise(ex: Exercise): Exercise {
  EXERCISE_BY_ID[ex.id] = ex;
  const i = CUSTOM_EXERCISES.findIndex((e) => e.id === ex.id);
  if (i >= 0) CUSTOM_EXERCISES[i] = ex;
  else CUSTOM_EXERCISES.push(ex);
  return ex;
}

export function getCustomExercises(): Exercise[] {
  return [...CUSTOM_EXERCISES];
}

export function findExercise(id: string): Exercise | undefined {
  return EXERCISE_BY_ID[id];
}

export function allExercises(): Exercise[] {
  return [...EXERCISES, ...CUSTOM_EXERCISES];
}

export function exerciseName(id: string): string {
  return EXERCISE_BY_ID[id]?.name ?? id;
}

/** 把备忘录里的动作名（去空格/括号/大小写差异）匹配到动作库 */
export function matchExerciseByName(rawName: string): Exercise | undefined {
  const norm = (s: string) => s.replace(/[\s（）()·\-_]/g, '').replace(/杆/g, '杠').toLowerCase();
  const key = norm(rawName);
  if (!key) return undefined;
  // 备忘录里的简称
  if (key === '后束') return EXERCISE_BY_ID['rear-delt-fly'];
  const list = allExercises();
  return (
    list.find((e) => norm(e.name) === key) ??
    list.find((e) => norm(e.name).includes(key) || key.includes(norm(e.name)))
  );
}
