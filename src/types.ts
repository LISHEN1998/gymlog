export type Progression = 'reps' | 'weight';

export type MuscleGroup = '胸' | '背' | '肩' | '手臂' | '腿' | '臀' | '核心' | '其他';

export type Equipment = '杠铃' | '哑铃' | '史密斯' | '器械' | '绳索' | '自重' | '其他';

export interface Exercise {
  id: string;
  name: string;
  muscle: MuscleGroup;
  equipment: Equipment;
  /** 记录的是单边重量，计算容量时 ×2 */
  unilateral?: boolean;
  /** 加重步进，默认 2.5kg */
  weightStep?: number;
  defaultRepLow?: number;
  defaultRepHigh?: number;
  defaultRestSec?: number;
}

/** 模板里一个动作的配置：次数区间 / 休息 / 进阶策略 */
export interface PlanExercise {
  id: string;
  exerciseId: string;
  repLow: number;
  repHigh: number;
  restSec: number;
  progression: Progression;
  note?: string;
  /** 建议组数，仅作初始值，可随时增删 */
  targetSets?: number;
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  subtitle?: string;
  exercises: PlanExercise[];
}

export interface WorkoutSet {
  id: string;
  weight: number;
  reps: number;
  /** 附加次数，如 70*9+1 里的 +1 */
  extraReps?: number;
  done: boolean;
  completedAt?: number;
}

export interface SessionExercise {
  id: string;
  exerciseId: string;
  sets: WorkoutSet[];
  planExerciseId?: string;
  repLow?: number;
  repHigh?: number;
  restSec: number;
  progression?: Progression;
  note?: string;
}

export interface Session {
  id: string;
  templateId?: string;
  templateName: string;
  startedAt: number;
  endedAt?: number;
  exercises: SessionExercise[];
  note?: string;
  /** 从日历计划里开始的训练：对应日期与计划项 */
  planDate?: string;
  planItemId?: string;
}

/** 日历计划里的一项：一次训练（模板）或休息 */
export interface PlanItem {
  id: string;
  kind: 'train' | 'rest';
  templateId?: string;
  /** 模板被删时的兜底显示名 */
  label: string;
  done?: boolean;
  sessionId?: string;
  /** 由「生成计划」排入的项，重新生成时可覆盖 */
  auto?: boolean;
}

/** 键为 YYYY-MM-DD */
export type Plan = Record<string, { date: string; items: PlanItem[] }>;

export interface PlanSettings {
  /** 训练日，0 = 周日 */
  weekdays: number[];
  /** 加练手臂的日子 */
  armDays: number[];
}
