import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getCustomExercises, matchExerciseByName, registerCustomExercise } from '../data/exercises';
import { parseMemo, type ParsedSession } from '../logic/memoParser';
import { saveCustomExercises } from '../storage';
import { colors, mono, radius, space } from '../theme';
import type { Session, WorkoutTemplate } from '../types';
import { dateKey, parseKey } from '../utils/date';
import { uid } from '../utils/id';

interface Props {
  templates: WorkoutTemplate[];
  onBack: () => void;
  onImport: (session: Session) => void;
}

const SAMPLE = `胸 A
1.02.53
卧推 (5-10) 120s加次
90kg*7
90kg*7
90kg*6
史密斯上斜 (8-12) 60s加次
70*9+1
70*8+1`;

const norm = (x: string) => x.replace(/\s/g, '').toUpperCase();

function toSession(p: ParsedSession, date: string, templates: WorkoutTemplate[]): Session {
  // 保留备忘录里的时刻，日期以输入框为准
  const time = new Date(p.dateTs ?? parseKey(date).getTime());
  const startedAt = parseKey(date).setHours(time.getHours(), time.getMinutes(), 0, 0);
  const end = startedAt + (p.durationSec ?? 0) * 1000;
  const template = templates.find((t) => norm(t.name) === norm(p.name));
  return {
    id: uid(),
    templateId: template?.id,
    templateName: template?.name ?? (p.name || '导入的训练'),
    startedAt,
    endedAt: end,
    exercises: p.exercises.map((pe) => {
      const matched = matchExerciseByName(pe.name);
      const ex =
        matched ??
        registerCustomExercise({
          id: `custom-${uid()}`,
          name: pe.name,
          muscle: '其他',
          equipment: '其他',
        });
      return {
        id: uid(),
        exerciseId: ex.id,
        repLow: pe.repLow,
        repHigh: pe.repHigh,
        restSec: pe.restSec,
        progression: pe.progression,
        note: pe.note,
        sets: pe.sets.map((s) => ({
          id: uid(),
          weight: s.weight,
          reps: s.reps,
          ...(s.extraReps ? { extraReps: s.extraReps } : {}),
          done: true,
          completedAt: end,
        })),
      };
    }),
  };
}

export default function ImportScreen({ templates, onBack, onImport }: Props) {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [typedDate, setTypedDate] = useState<string | null>(null);

  const parsed = useMemo(() => (text.trim() ? parseMemo(text) : null), [text]);
  const setCount = parsed?.exercises.reduce((n, e) => n + e.sets.length, 0) ?? 0;
  const date = typedDate ?? dateKey(parsed?.dateTs ?? Date.now());
  const dateOk = /^\d{4}-\d{2}-\d{2}$/.test(date) && dateKey(parseKey(date)) === date;
  const canImport = !!parsed && parsed.exercises.length > 0 && setCount > 0 && dateOk;

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={onBack} hitSlop={8} style={styles.side}>
          <Text style={styles.back}>‹ 返回</Text>
        </Pressable>
        <Text style={styles.title}>导入备忘录</Text>
        <View style={styles.side} />
      </View>

      <ScrollView
        contentContainerStyle={{ padding: space(5), paddingBottom: insets.bottom + 32 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.hint}>
          把备忘录里一次训练的文本整段粘贴进来，格式如：{'\n'}
          标题行 · 时长（1.02.53）· 动作行（卧推 (5-10) 120s加次）· 组行（90kg*7 / 70*9+1）
        </Text>

        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          multiline
          placeholder={SAMPLE}
          placeholderTextColor={colors.textFaint}
          textAlignVertical="top"
        />

        <View style={styles.row}>
          <Pressable style={styles.smallBtn} onPress={() => setText(SAMPLE)}>
            <Text style={styles.smallBtnText}>填入示例</Text>
          </Pressable>
          <Pressable style={styles.smallBtn} onPress={() => setText('')}>
            <Text style={styles.smallBtnText}>清空</Text>
          </Pressable>
        </View>

        {parsed && (
          <View style={styles.preview}>
            <Text style={styles.previewTitle}>
              解析结果：{parsed.name || '未命名'}
              {parsed.durationSec ? ` · 时长 ${Math.floor(parsed.durationSec / 60)} 分` : ''}
            </Text>
            {parsed.exercises.length === 0 && (
              <Text style={styles.previewWarn}>没有识别到动作行，请检查括号和 s 的写法</Text>
            )}
            {parsed.exercises.map((e, i) => (
              <View key={i} style={styles.previewItem}>
                <View style={styles.previewHead}>
                  <Text style={styles.previewName}>{e.name}</Text>
                  <Text style={styles.previewMeta}>
                    {e.repLow != null ? `${e.repLow}-${e.repHigh} · ` : ''}{e.restSec}s · {e.progression === 'weight' ? '加重' : '加次'}
                  </Text>
                </View>
                {e.note ? <Text style={styles.previewNote}>{e.note}</Text> : null}
                <Text style={styles.previewSets}>
                  {e.sets.map((s, j) => (
                    <Text key={j}>
                      {s.weight}×{s.reps}
                      {s.extraReps ? `+${s.extraReps}` : ''}
                      {j < e.sets.length - 1 ? '   ' : ''}
                    </Text>
                  ))}
                </Text>
              </View>
            ))}
          </View>
        )}

        <Text style={[styles.hint, { marginTop: space(4) }]}>
          训练日期（自动读备忘录顶部的日期，可改）{dateOk ? '' : '　格式应为 2026-12-27'}
        </Text>
        <TextInput style={[styles.input, { minHeight: 0 }]} value={date} onChangeText={setTypedDate} />

        <Pressable
          disabled={!canImport}
          onPress={() => {
            if (!parsed) return;
            const session = toSession(parsed, date, templates);
            void saveCustomExercises(getCustomExercises());
            onImport(session);
          }}
          style={[styles.importBtn, !canImport && { opacity: 0.4 }]}
        >
          <Text style={styles.importBtnText}>导入为一条训练记录</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space(5),
    paddingBottom: space(3),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  side: { width: 72 },
  back: { color: colors.textDim, fontSize: 15 },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },

  hint: { fontSize: 12, color: colors.textDim, lineHeight: 18, marginBottom: space(3) },
  input: {
    minHeight: 180,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    fontSize: 14,
    padding: space(4),
    lineHeight: 21,
    ...mono,
  },
  row: { flexDirection: 'row', gap: 8, marginTop: space(3) },
  smallBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.sm,
    backgroundColor: colors.cardAlt,
  },
  smallBtnText: { color: colors.textDim, fontSize: 13, fontWeight: '600' },

  preview: {
    marginTop: space(4),
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space(4),
    borderWidth: 1,
    borderColor: colors.border,
  },
  previewTitle: { fontSize: 13, color: colors.accent, fontWeight: '700', marginBottom: space(2) },
  previewWarn: { fontSize: 13, color: colors.red, marginTop: space(2) },
  previewItem: { marginTop: space(3) },
  previewHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  previewName: { fontSize: 15, fontWeight: '700', color: colors.text, flexShrink: 1 },
  previewMeta: { fontSize: 11, color: colors.textDim, marginLeft: space(2) },
  previewNote: { fontSize: 12, color: colors.textDim, marginTop: 2 },
  previewSets: { fontSize: 14, color: colors.text, marginTop: 2, ...mono },

  importBtn: {
    marginTop: space(5),
    backgroundColor: colors.accent,
    borderRadius: radius.lg,
    paddingVertical: space(4),
    alignItems: 'center',
  },
  importBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
});
