// @ts-nocheck
import assert from 'node:assert';

import { exerciseSeries, weightSeries } from '../src/logic/stats';
import { buildScale } from '../src/utils/scale';

const set = (weight, reps, done = true, extraReps) => ({ id: `${Math.random()}`, weight, reps, done, extraReps });
const session = (id, startedAt, exercises) => ({
  id,
  startedAt,
  endedAt: startedAt + 1,
  templateName: 't',
  exercises: exercises.map(([exerciseId, sets], i) => ({ id: `${id}-${i}`, exerciseId, restSec: 60, sets })),
});

const data = [
  session('b', 2000, [['bench-press', [set(92.5, 6), set(100, 5, false)]]]),
  session('a', 1000, [['bench-press', [set(90, 7)]], ['bench-press', [set(80, 10, true, 2)]]]),
  session('c', 3000, [['bench-press', [set(95, 5, false)]]]),
];

// 升序、忽略未打勾的组、同一动作两个卡片合并
assert.deepEqual(exerciseSeries(data, 'bench-press', 'weight').map((p) => p.value), [90, 92.5]);
assert.deepEqual(exerciseSeries(data, 'bench-press', 'volume').map((p) => p.value), [90 * 7 + 80 * 12, 92.5 * 6]);
assert.deepEqual(exerciseSeries(data, 'bench-press', 'oneRm').map((p) => p.value), [112, 111]);

for (const [min, max] of [[90, 92.5], [90, 90], [1200, 5400], [7.5, 10]]) {
  const s = buildScale(min, max);
  assert.ok(s.lo <= min && s.hi >= max && s.ticks.length >= 2 && s.ticks.length <= 6, `${min}-${max}: ${s.ticks}`);
}

// 体重按日期升序，日期键保留在 sessionId 里
const ws = weightSeries({ '2027-01-03': 73.2, '2027-01-01': 74, '2026-12-30': 74.5 });
assert.deepEqual(ws.map((p) => [p.sessionId, p.value]), [['2026-12-30', 74.5], ['2027-01-01', 74], ['2027-01-03', 73.2]]);
assert.ok(ws[0].ts < ws[1].ts && ws[1].ts < ws[2].ts);
assert.deepEqual(weightSeries({}), []);

console.log('stats checks OK');
