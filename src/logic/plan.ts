import type { Plan, PlanItem, PlanSettings, Session, WorkoutTemplate } from '../types';
import { addDays, dateKey, parseKey } from '../utils/date';
import { uid } from '../utils/id';

/** A 轮：胸背肩；B 轮：胸背腿；A、B 交替 */
export const CYCLE = ['t-chest-a', 't-back-a', 't-shoulder-a', 't-chest-b', 't-back-b', 't-legs'];
export const ARMS_ID = 't-arms';

const inCycle = (i: PlanItem) => !!i.templateId && CYCLE.includes(i.templateId);
const after = (id: string, cycle: string[] = CYCLE) => cycle[(cycle.indexOf(id) + 1) % cycle.length];

export const planItem = (t: WorkoutTemplate, auto = false): PlanItem => ({
  id: uid(),
  kind: 'train',
  templateId: t.id,
  label: t.name,
  ...(auto ? { auto } : {}),
});

export const restItem = (): PlanItem => ({ id: uid(), kind: 'rest', label: '休息' });

export function setDayItems(plan: Plan, date: string, items: PlanItem[]): Plan {
  const next = { ...plan };
  if (items.length === 0) delete next[date];
  else next[date] = { date, items };
  return next;
}

/**
 * date 之前最后一次轮换训练的下一个；没有记录从胸 A 开始。
 * 今天以前没练的计划不算数，避免漏练的部位被跳过。
 */
export function nextInCycle(plan: Plan, sessions: Session[], date: string, today: string): string {
  const seen: { date: string; id: string }[] = [];
  for (const day of Object.values(plan)) {
    for (const i of day.items) {
      if (inCycle(i) && (i.done || day.date >= today)) seen.push({ date: day.date, id: i.templateId! });
    }
  }
  for (const s of sessions) {
    if (s.templateId && CYCLE.includes(s.templateId)) seen.push({ date: dateKey(s.startedAt), id: s.templateId });
  }
  const last = seen.filter((x) => x.date < date).sort((a, b) => a.date.localeCompare(b.date)).pop();
  return last ? after(last.id) : CYCLE[0];
}

/**
 * 生成 from 到当月月底的计划。
 * 已完成和手动添加的项保留，之前自动生成但没练的项会被覆盖。
 */
export function generateMonth(
  plan: Plan,
  sessions: Session[],
  templates: WorkoutTemplate[],
  settings: PlanSettings,
  from: string,
  startId: string
): Plan {
  const byId = new Map(templates.map((t) => [t.id, t]));
  const cycle = CYCLE.filter((id) => byId.has(id));
  let idx = Math.max(0, cycle.indexOf(startId));
  const month = from.slice(0, 7);
  let next = plan;
  for (let date = from; date.startsWith(month); date = addDays(date, 1)) {
    const weekday = parseKey(date).getDay();
    const items = (next[date]?.items ?? []).filter((i) => i.done || !i.auto);
    const logged = sessions.filter((s) => dateKey(s.startedAt) === date).map((s) => s.templateId);
    const existing = items.find(inCycle)?.templateId ?? logged.find((id) => !!id && cycle.includes(id));
    const resting = items.some((i) => i.kind === 'rest');
    if (existing) {
      idx = (cycle.indexOf(existing) + 1) % cycle.length;
    } else if (cycle.length && settings.weekdays.includes(weekday) && !resting) {
      items.unshift(planItem(byId.get(cycle[idx])!, true));
      idx = (idx + 1) % cycle.length;
    }
    const arms = byId.get(ARMS_ID);
    const hasArms = items.some((i) => i.templateId === ARMS_ID) || logged.includes(ARMS_ID);
    if (arms && settings.armDays.includes(weekday) && !hasArms && !resting) {
      items.push(planItem(arms, true));
    }
    next = setDayItems(next, date, items);
  }
  return next;
}

/**
 * 某天练不了：这天及之后没练的轮换训练依次后移一个训练日，部位不会漏。
 * 这天改记为休息，当天的手臂加练直接取消。
 */
export function postpone(plan: Plan, date: string, settings: PlanSettings): Plan {
  const queue: { date: string; item: PlanItem }[] = [];
  for (const key of Object.keys(plan).sort()) {
    if (key < date) continue;
    for (const item of plan[key].items) if (inCycle(item) && !item.done) queue.push({ date: key, item });
  }
  if (queue.length === 0 || queue[0].date !== date) return plan;

  const slots = queue.map((q) => q.date).filter((d) => d > date);
  let tail = queue[queue.length - 1].date;
  while (slots.length < queue.length) {
    for (let n = 0; n < 14; n++) {
      tail = addDays(tail, 1);
      const busy = plan[tail]?.items.some((i) => i.kind === 'rest' || inCycle(i));
      const trainingDay = settings.weekdays.length === 0 || settings.weekdays.includes(parseKey(tail).getDay());
      if (!busy && trainingDay) break;
    }
    slots.push(tail);
  }

  const moving = new Set(queue.map((q) => q.item.id));
  let next: Plan = { ...plan };
  for (const d of new Set(queue.map((q) => q.date))) {
    next = setDayItems(next, d, next[d].items.filter((i) => !moving.has(i.id)));
  }
  queue.forEach((q, i) => {
    next = setDayItems(next, slots[i], [q.item, ...(next[slots[i]]?.items ?? [])]);
  });
  const kept = (next[date]?.items ?? []).filter((i) => i.done);
  return setDayItems(next, date, [...kept, restItem()]);
}

/** 训练完成或导入后，把对应日期的计划项标记为已练 */
export function markDone(plan: Plan, session: Session): Plan {
  const date = dateKey(session.startedAt);
  let next = plan;
  let item: PlanItem | undefined;
  // 从别的日期的计划项开始的训练，挪到实际训练那天
  if (session.planDate && session.planItemId) {
    item = plan[session.planDate]?.items.find((i) => i.id === session.planItemId);
    if (item && session.planDate !== date) {
      next = setDayItems(next, session.planDate, next[session.planDate].items.filter((i) => i.id !== item!.id));
    }
  }
  const items = [...(next[date]?.items ?? [])];
  let at = items.findIndex((i) => i.id === item?.id);
  if (at < 0 && !item) {
    at = items.findIndex((i) => !i.done && !!session.templateId && i.templateId === session.templateId);
  }
  const base = at >= 0 ? items[at] : item;
  if (!base) return next;
  const done = { ...base, done: true, sessionId: session.id };
  if (at >= 0) items[at] = done;
  else items.push(done);
  return setDayItems(next, date, items);
}

/** 删除训练记录时，取消计划项上的完成状态 */
export function unlinkSession(plan: Plan, sessionId: string): Plan {
  let next = plan;
  for (const day of Object.values(plan)) {
    if (!day.items.some((i) => i.sessionId === sessionId)) continue;
    next = setDayItems(
      next,
      day.date,
      day.items.map((i) => (i.sessionId === sessionId ? { ...i, done: false, sessionId: undefined } : i))
    );
  }
  return next;
}
