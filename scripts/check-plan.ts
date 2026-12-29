// @ts-nocheck
import assert from 'node:assert';

import { matchExerciseByName } from '../src/data/exercises';
import { TEMPLATES } from '../src/data/templates';
import { parseMemo } from '../src/logic/memoParser';
import { generateMonth, markDone, nextInCycle, planItem, postpone, setDayItems, unlinkSession } from '../src/logic/plan';
import { dateKey, monthGrid } from '../src/utils/date';

const settings = { weekdays: [1, 2, 3, 4, 5, 0], armDays: [0] };
const ids = (plan, d) => (plan[d]?.items ?? []).map((i) => i.templateId ?? i.kind);

// 2027-01-01 是周五
let plan = generateMonth({}, [], TEMPLATES, settings, '2027-01-01', 't-chest-a');
assert.deepEqual(ids(plan, '2027-01-01'), ['t-chest-a']);
assert.deepEqual(ids(plan, '2027-01-02'), []);
assert.deepEqual(ids(plan, '2027-01-03'), ['t-back-a', 't-arms']);
assert.deepEqual(['04', '05', '06', '07', '08'].map((d) => ids(plan, `2027-01-${d}`)[0]), [
  't-shoulder-a', 't-chest-b', 't-back-b', 't-legs', 't-chest-a',
]);
assert.ok(Object.keys(plan).every((d) => d.startsWith('2027-01')));
// 重复生成结果不变
const again = generateMonth(plan, [], TEMPLATES, settings, '2027-01-01', 't-chest-a');
for (const d of Object.keys(plan)) assert.deepEqual(ids(again, d), ids(plan, d));
assert.deepEqual(Object.keys(again).sort(), Object.keys(plan).sort());
// 下个月接着轮换
assert.equal(nextInCycle(plan, [], '2027-02-01', '2027-01-01'), nextInCycle(plan, [], '2027-02-01', '2027-01-31'));

// 顺延：当天变休息，后面依次后移，不漏部位
const moved = postpone(plan, '2027-01-04', settings);
assert.deepEqual(ids(moved, '2027-01-04'), ['rest']);
assert.deepEqual(ids(moved, '2027-01-05'), ['t-shoulder-a']);
assert.deepEqual(ids(moved, '2027-01-06'), ['t-chest-b']);
const count = (p) => Object.values(p).flatMap((d) => d.items).filter((i) => i.kind === 'train').length;
assert.equal(count(moved), count(plan));
// 周日顺延取消当天手臂
assert.deepEqual(ids(postpone(plan, '2027-01-03', settings), '2027-01-03'), ['rest']);

// 完成与删除记录
const start = new Date(2027, 0, 5, 19).getTime();
const item = plan['2027-01-04'].items[0];
const session = { id: 's1', templateId: item.templateId, templateName: '肩 A', startedAt: start, exercises: [], planDate: '2027-01-04', planItemId: item.id };
const done = markDone(plan, session);
assert.deepEqual(ids(done, '2027-01-04'), []);
assert.equal(done['2027-01-05'].items.find((i) => i.id === item.id).sessionId, 's1');
assert.equal(unlinkSession(done, 's1')['2027-01-05'].items.find((i) => i.id === item.id).done, false);

// 手动增删
const manual = setDayItems({}, '2027-01-02', [planItem(TEMPLATES[0])]);
assert.equal(ids(manual, '2027-01-02').length, 1);
assert.deepEqual(setDayItems(manual, '2027-01-02', []), {});

assert.equal(dateKey(new Date(2027, 0, 1, 0, 5)), '2027-01-01');
assert.equal(monthGrid(2027, 0).length % 7, 0);

// 新截图里的写法
const back = parseMemo(`2026年12月27日 11:25
背 A
1.12.48
引体向上（力竭）120s加次
16
13
下压固定器械 (12-15) 60s加次
32.5*14+6`);
assert.equal(dateKey(back.dateTs), '2026-12-27');
assert.equal(back.durationSec, 4368);
assert.deepEqual(back.exercises[0].sets, [{ weight: 0, reps: 16 }, { weight: 0, reps: 13 }]);
assert.equal(back.exercises[0].repLow, undefined);
const shoulder = parseMemo(`肩 A
55.48
哑铃侧平举 (12-16) 60s降重到7.5
10*15+13
后束 (12-16) 减一片递减60s
20*16+13`);
assert.equal(shoulder.exercises.length, 2);
assert.equal(shoulder.exercises[0].note, '降重到7.5');
assert.equal(shoulder.exercises[1].restSec, 60);

for (const [name, id] of [
  ['T杆划船', 't-bar-row'], ['后束', 'rear-delt-fly'], ['哑铃推肩', 'dumbbell-shoulder-press'],
  ['绳索单手下拉双滑轮龙门架', 'cable-single-pulldown'], ['哑铃上斜夹胸', 'incline-dumbbell-fly'],
  ['器械划船双手', 'machine-row-both'], ['俯身哑铃飞鸟', 'bent-over-dumbbell-fly'],
]) assert.equal(matchExerciseByName(name)?.id, id, name);

console.log('plan checks OK');
