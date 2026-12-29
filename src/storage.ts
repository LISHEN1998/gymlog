import AsyncStorage from '@react-native-async-storage/async-storage';

import { TEMPLATES } from './data/templates';
import type { Exercise, Plan, PlanSettings, Session, WorkoutTemplate } from './types';

const KEY = {
  sessions: 'gymlog.sessions.v1',
  templates: 'gymlog.templates.v1',
  active: 'gymlog.active.v1',
  customs: 'gymlog.customExercises.v1',
  seeded: 'gymlog.templates.seeded.v2',
  plan: 'gymlog.plan.v1',
  planSettings: 'gymlog.planSettings.v1',
  weights: 'gymlog.weights.v1',
};

export async function loadSessions(): Promise<Session[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY.sessions);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Session[]) : [];
  } catch {
    return [];
  }
}

export async function saveSessions(sessions: Session[]): Promise<void> {
  await AsyncStorage.setItem(KEY.sessions, JSON.stringify(sessions));
}

export async function loadTemplates(): Promise<WorkoutTemplate[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY.templates);
    if (!raw) {
      // 全新安装已含全部内置模板，之后删掉的不要再补回来
      await AsyncStorage.setItem(KEY.seeded, '1');
      return TEMPLATES;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return TEMPLATES;
    let list = parsed as WorkoutTemplate[];
    // 存过模板的旧数据，补一次后来新增的内置模板
    if (!(await AsyncStorage.getItem(KEY.seeded))) {
      const added = TEMPLATES.filter(
        (t) => ['t-chest-b', 't-back-a', 't-shoulder-a'].includes(t.id) && !list.some((x) => x.id === t.id)
      );
      list = [...list, ...added];
      await AsyncStorage.setItem(KEY.templates, JSON.stringify(list));
      await AsyncStorage.setItem(KEY.seeded, '1');
    }
    return list.filter((t, i) => list.findIndex((x) => x.id === t.id) === i);
  } catch {
    return TEMPLATES;
  }
}

export async function saveTemplates(templates: WorkoutTemplate[]): Promise<void> {
  await AsyncStorage.setItem(KEY.templates, JSON.stringify(templates));
}

export async function loadActive(): Promise<Session | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY.active);
    if (!raw) return null;
    return JSON.parse(raw) as Session;
  } catch {
    return null;
  }
}

export async function saveActive(session: Session | null): Promise<void> {
  if (session) {
    await AsyncStorage.setItem(KEY.active, JSON.stringify(session));
  } else {
    await AsyncStorage.removeItem(KEY.active);
  }
}

export async function loadCustomExercises(): Promise<Exercise[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY.customs);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Exercise[]) : [];
  } catch {
    return [];
  }
}

export async function saveCustomExercises(list: Exercise[]): Promise<void> {
  await AsyncStorage.setItem(KEY.customs, JSON.stringify(list));
}

export async function loadPlan(): Promise<Plan> {
  try {
    const raw = await AsyncStorage.getItem(KEY.plan);
    return raw ? (JSON.parse(raw) as Plan) : {};
  } catch {
    return {};
  }
}

export async function savePlan(plan: Plan): Promise<void> {
  await AsyncStorage.setItem(KEY.plan, JSON.stringify(plan));
}

export async function loadPlanSettings(): Promise<PlanSettings> {
  const fallback: PlanSettings = { weekdays: [1, 2, 3, 4, 5], armDays: [6, 0] };
  try {
    const raw = await AsyncStorage.getItem(KEY.planSettings);
    return raw ? (JSON.parse(raw) as PlanSettings) : fallback;
  } catch {
    return fallback;
  }
}

export async function savePlanSettings(v: PlanSettings): Promise<void> {
  await AsyncStorage.setItem(KEY.planSettings, JSON.stringify(v));
}

export async function loadWeights(): Promise<Record<string, number>> {
  try {
    const raw = await AsyncStorage.getItem(KEY.weights);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export async function saveWeights(weights: Record<string, number>): Promise<void> {
  await AsyncStorage.setItem(KEY.weights, JSON.stringify(weights));
}
