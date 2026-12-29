// @ts-nocheck
import assert from 'node:assert';

import { EXERCISE_BY_ID, EXERCISES, matchExerciseByName, registerCustomExercise } from '../src/data/exercises';
import { TEMPLATES } from '../src/data/templates';
import { suggestNextWeight } from '../src/logic/progression';
import { createSessionFromTemplate, prefillFromLast, sessionVolume, setVolume } from '../src/logic/session';
import type { Session, SessionExercise, WorkoutSet } from '../src/types';

// 模板结构
for (const t of TEMPLATES) {
  assert.ok(t.exercises.length > 0, `${t.name} 为空`);
  for (const pe of t.exercises) {
    assert.ok(EXERCISE_BY_ID[pe.exerciseId], `模板 ${t.name} 引用了不存在的动作 ${pe.exerciseId}`);
  }
}
assert.equal(TEMPLATES.length, 8);
assert.equal(new Set(TEMPLATES.map((t) => t.id)).size, TEMPLATES.length);
assert.equal(new Set(EXERCISES.map((e) => e.id)).size, EXERCISES.length);
assert.equal(new Set(EXERCISES.map((e) => e.name)).size, EXERCISES.length);

// 名称模糊匹配
assert.equal(matchExerciseByName('卧推')?.id, 'bench-press');
assert.equal(matchExerciseByName('史密斯上斜')?.id, 'smith-incline');
assert.equal(matchExerciseByName('固定器械上胸单手重量')?.id, 'machine-upper-chest-single');
assert.equal(matchExerciseByName('窄对握高位下拉')?.id, 'narrow-neutral-pulldown');
assert.equal(matchExerciseByName('大剪刀')?.id, 'big-scissor');
assert.equal(matchExerciseByName('不存在的动作'), undefined);
const custom = registerCustomExercise({ id: 'custom-x', name: '自定义划船', muscle: '其他', equipment: '其他' });
assert.equal(matchExerciseByName('自定义划船')?.id, custom.id);

// 容量：单边 ×2，+N 计入
const uni: SessionExercise = {
  id: 'se1',
  exerciseId: 'dumbbell-lateral-raise',
  restSec: 60,
  sets: [{ id: 's1', weight: 7.5, reps: 17, done: true }],
};
assert.equal(setVolume(uni, uni.sets[0]), 7.5 * 17 * 2);

const balanced: SessionExercise = {
  id: 'se2',
  exerciseId: 'bench-press',
  restSec: 120,
  sets: [
    { id: 's1', weight: 70, reps: 9, extraReps: 1, done: true },
    { id: 's2', weight: 70, reps: 9, extraReps: 1, done: true },
  ],
};
assert.equal(setVolume(balanced, balanced.sets[0]), 70 * 10);

// 模板 → 草稿
const tpl = TEMPLATES[0];
const draft = createSessionFromTemplate(tpl);
assert.equal(draft.templateName, '胸 A');
assert.equal(draft.exercises.length, tpl.exercises.length);
assert.equal(draft.exercises[0].restSec, 120);
assert.ok(draft.exercises.every((e) => e.sets.length === 4));

// 用上次同模板数据预填
const ended: Session = {
  id: 'old',
  templateId: tpl.id,
  templateName: tpl.name,
  startedAt: 1000,
  endedAt: 2000,
  exercises: [
    {
      id: 'x1',
      exerciseId: 'bench-press',
      restSec: 120,
      sets: [
        { id: 'a', weight: 90, reps: 7, done: true },
        { id: 'b', weight: 90, reps: 6, done: true },
      ],
    },
  ],
};
const next = prefillFromLast(draft, [ended]);
const first = next.exercises[0];
assert.equal(first.sets.length, 4); // 补齐到 4 组
assert.equal(first.sets[0].weight, 90);
assert.equal(first.sets[0].reps, 7);
assert.equal(first.sets[0].done, false);
assert.equal(first.sets[1].reps, 6);
assert.equal(first.sets[2].weight, 0);
// 没有历史的动作保持空白
assert.equal(next.exercises[1].sets[0].weight, 0);

// 总容量只算已完成
assert.equal(sessionVolume(next), 0);

// 进阶建议
const mk = (progression: 'reps' | 'weight', weights: number[], reps: number[]): SessionExercise => ({
  id: 'p',
  exerciseId: 'bench-press',
  restSec: 120,
  repLow: 5,
  repHigh: 10,
  progression,
  sets: weights.map((w, i) => ({ id: `s${i}`, weight: w, reps: reps[i], done: true }) as WorkoutSet),
});

assert.match(suggestNextWeight(mk('reps', [90, 90, 90], [10, 10, 10])) ?? '', /90 → 92.5kg/);
assert.match(suggestNextWeight(mk('reps', [90, 90, 90], [10, 10, 9])) ?? '', /继续 90kg/);
assert.match(suggestNextWeight(mk('weight', [75, 75, 75], [12, 12, 12])) ?? '', /75 → 77.5kg/);
assert.match(suggestNextWeight(mk('weight', [75, 75], [12, 10])) ?? '', /75 → 77.5kg/);
assert.match(suggestNextWeight(mk('weight', [75, 75], [9, 9])) ?? '', /继续 75kg/);
assert.equal(suggestNextWeight(mk('reps', [90], [5])), '继续 90kg，先把每组的次数往 10 次堆');
assert.equal(
  suggestNextWeight(mk('reps', [90, 85], [10, 10])),
  '重量不统一，先固定一个重量再判断进阶'
);

console.log('logic checks OK:', TEMPLATES.map((t) => `${t.name}(${t.exercises.length})`).join(' '));
