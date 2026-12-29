// @ts-nocheck
import assert from 'node:assert';

import { parseMemo } from '../src/logic/memoParser';

const chestA = `胸 A
1.02.53
卧推 (5-10) 120s加次
90kg*7
90kg*7
90kg*6
90kg*5

史密斯上斜 (8-12) 60s加次
70*9+1
70*8+1
70*8+1
70*9+1

蝴蝶机夹胸 (12-15) 30s加次
50*14
50*14
50*14
50*12

固定器械下胸 (8-12) 60s加重
75*12
75*12
75*13

固定器械上胸单手重量 (8-12) 60s加次
40*15`;

const chest = parseMemo(chestA);
assert.equal(chest.name, '胸 A');
assert.equal(chest.durationSec, 1 * 3600 + 2 * 60 + 53);
assert.equal(chest.exercises.length, 5);

const bench = chest.exercises[0];
assert.equal(bench.name, '卧推');
assert.equal(bench.repLow, 5);
assert.equal(bench.repHigh, 10);
assert.equal(bench.restSec, 120);
assert.equal(bench.progression, 'reps');
assert.deepEqual(bench.sets, [
  { weight: 90, reps: 7 },
  { weight: 90, reps: 7 },
  { weight: 90, reps: 6 },
  { weight: 90, reps: 5 },
]);

assert.equal(chest.exercises[1].sets[0].extraReps, 1);
assert.equal(chest.exercises[1].sets[0].reps, 9);
assert.equal(chest.exercises[3].progression, 'weight');
assert.equal(chest.exercises[4].name, '固定器械上胸单手重量');

const backB = parseMemo(`背 B
51.02
窄对握高位下拉 (10-12) 60s加次
57*13
57*13
绳索划船 (10-12) 60s加次
47*12`);

assert.equal(backB.name, '背 B');
assert.equal(backB.durationSec, 51 * 60 + 2);
assert.equal(backB.exercises.length, 2);
assert.equal(backB.exercises[1].sets[0].weight, 47);

const legs = parseMemo(`腿
1.08.28
器械深蹲 (5-10) 120s加次
100kg*11
100kg*10

腿屈伸 (10-15休息30s再继续做) 60s加次
45*14+5
45*13+5
45*14+10`);

assert.equal(legs.durationSec, 1 * 3600 + 8 * 60 + 28);
assert.equal(legs.exercises[1].repHigh, 15);
assert.match(legs.exercises[1].note ?? '', /休息30s再继续做/);
assert.equal(legs.exercises[1].sets[2].extraReps, 10);

console.log('memoParser OK:', chest.exercises.length, backB.exercises.length, legs.exercises.length);
