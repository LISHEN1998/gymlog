import type { Progression } from '../types';

export interface ParsedExercise {
  name: string;
  repLow?: number;
  repHigh?: number;
  restSec: number;
  progression: Progression;
  note?: string;
  sets: { weight: number; reps: number; extraReps?: number }[];
}

export interface ParsedSession {
  name: string;
  durationSec?: number;
  /** 备忘录顶部的日期时间 */
  dateTs?: number;
  exercises: ParsedExercise[];
}

// 动作行：名称（次数要求）[说明] 120s [说明]
const EXERCISE_RE = /^(.+?)\s*[（(]([^）)]*)[）)]\s*(.*?)(\d+)\s*s(?![a-z])\s*(.*)$/i;
const RANGE_RE = /(\d+)\s*[-–~至]\s*(\d+)/;
/** 只记次数的组（引体向上等自重动作） */
const REPS_ONLY_RE = /^(\d{1,3})(?:\s*\+\s*(\d+))?$/;
const DATE_RE = /^(\d{4})年\s*(\d{1,2})月\s*(\d{1,2})日(?:\s*(\d{1,2}):(\d{2}))?/;
const SET_RE = /^(\d+(?:\.\d+)?)\s*(?:kg)?\s*[*x×]\s*(\d+)(?:\s*\+\s*(\d+))?\s*$/i;
const TIME_RE = /^(?:(\d+)\.)?(\d{1,2})\.(\d{2})$/;

function parseDuration(line: string): number | undefined {
  const m = TIME_RE.exec(line);
  if (!m) return undefined;
  if (m[1] !== undefined) {
    return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
  }
  return Number(m[2]) * 60 + Number(m[3]);
}

/**
 * 解析备忘录里的训练记录文本。兼容如下格式：
 *
 *   胸 A
 *   1.02.53
 *   卧推 (5-10) 120s加次
 *   90kg*7
 *   70*9+1
 */
export function parseMemo(input: string): ParsedSession {
  const lines = input
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const result: ParsedSession = { name: '', exercises: [] };
  let current: ParsedExercise | null = null;

  for (const line of lines) {
    const date = DATE_RE.exec(line);
    if (date) {
      const [, y, mo, d, h, mi] = date;
      result.dateTs = new Date(Number(y), Number(mo) - 1, Number(d), Number(h ?? 12), Number(mi ?? 0)).getTime();
      continue;
    }

    const ex = EXERCISE_RE.exec(line);
    if (ex) {
      const [, name, inside, middle, restSec, tail] = ex;
      const range = RANGE_RE.exec(inside);
      const extra = `${middle} ${tail}`;
      const progression: Progression = /加重/.test(extra) ? 'weight' : 'reps';
      const note = [range ? inside.replace(range[0], '') : inside, extra.replace(/加次|加重/g, '')]
        .map((x) => x.trim())
        .filter(Boolean)
        .join(' ');
      current = {
        name: name.trim(),
        ...(range ? { repLow: Number(range[1]), repHigh: Number(range[2]) } : {}),
        restSec: Number(restSec),
        progression,
        ...(note ? { note } : {}),
        sets: [],
      };
      result.exercises.push(current);
      continue;
    }

    const only = REPS_ONLY_RE.exec(line);
    if (only && current) {
      current.sets.push({ weight: 0, reps: Number(only[1]), ...(only[2] ? { extraReps: Number(only[2]) } : {}) });
      continue;
    }

    const set = SET_RE.exec(line);
    if (set && current) {
      current.sets.push({
        weight: Number(set[1]),
        reps: Number(set[2]),
        ...(set[3] ? { extraReps: Number(set[3]) } : {}),
      });
      continue;
    }

    if (!result.durationSec) {
      const sec = parseDuration(line);
      if (sec !== undefined) {
        result.durationSec = sec;
        continue;
      }
    }

    if (!result.name && !/\d/.test(line)) {
      result.name = line;
    }
  }

  return result;
}

/** 把解析结果格式化成给人看的摘要 */
export function describeParsed(p: ParsedSession): string {
  const parts = p.exercises.map((e) => `${e.name} ${e.sets.length}组`);
  return parts.join(' · ');
}
