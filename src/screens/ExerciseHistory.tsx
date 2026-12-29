import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import TrendChart from '../components/TrendChart';
import { exerciseName } from '../data/exercises';
import { exerciseSeries, METRIC_OPTIONS, type Metric } from '../logic/stats';
import { colors, mono, radius, space } from '../theme';
import type { Session } from '../types';
import { fmtShortDate, fmtWeight } from '../utils/format';

const MAX_POINTS = 20;

interface Props {
  exerciseId: string;
  sessions: Session[];
  onClose: () => void;
}

/** 单个动作的历史：曲线 + 每次训练的组明细。盖在当前页面上，不打断训练 */
export default function ExerciseHistory({ exerciseId, sessions, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const [metric, setMetric] = useState<Metric>(() =>
    exerciseSeries(sessions, exerciseId, 'weight').length ? 'weight' : 'reps'
  );
  const points = exerciseSeries(sessions, exerciseId, metric);
  const option = METRIC_OPTIONS.find((m) => m.key === metric)!;

  const records = [...sessions]
    .sort((a, b) => b.startedAt - a.startedAt)
    .map((s) => ({
      id: s.id,
      ts: s.startedAt,
      sets: s.exercises
        .filter((e) => e.exerciseId === exerciseId)
        .flatMap((e) => e.sets)
        .filter((x) => x.done && x.reps > 0),
    }))
    .filter((r) => r.sets.length > 0);

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={onClose} hitSlop={8} style={styles.side}>
          <Text style={styles.back}>‹ 返回</Text>
        </Pressable>
        <Text style={styles.title} numberOfLines={1}>
          {exerciseName(exerciseId)}
        </Text>
        <View style={styles.side} />
      </View>
      <ScrollView contentContainerStyle={{ padding: space(5), paddingBottom: insets.bottom + 24 }}>
        {records.length === 0 ? (
          <Text style={styles.empty}>还没有记录。训练时给组打上 ✓ 后，这里会出现曲线。</Text>
        ) : (
          <>
            <View style={styles.segment}>
              {METRIC_OPTIONS.map((m) => (
                <Pressable key={m.key} onPress={() => setMetric(m.key)} style={[styles.segItem, m.key === metric && styles.segActive]}>
                  <Text style={[styles.segText, m.key === metric && styles.segTextActive]}>{m.label}</Text>
                </Pressable>
              ))}
            </View>
            {points.length > 0 ? (
              <TrendChart key={metric} points={points.slice(-MAX_POINTS)} unit={option.unit} />
            ) : (
              <Text style={styles.empty}>这个动作没有带重量的记录，看「最多次数」。</Text>
            )}
            {records.map((r) => (
              <View key={r.id} style={styles.record}>
                <Text style={styles.date}>{fmtShortDate(r.ts)}</Text>
                <Text style={styles.sets}>
                  {r.sets
                    .map((x) => `${x.weight ? `${fmtWeight(x.weight)}×` : ''}${x.reps}${x.extraReps ? `+${x.extraReps}` : ''}`)
                    .join('   ')}
                </Text>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space(5),
    paddingBottom: space(3),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  side: { width: 64 },
  back: { color: colors.textDim, fontSize: 15 },
  title: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '700', color: colors.text },
  empty: { fontSize: 13, color: colors.textDim, lineHeight: 19, marginTop: space(4) },
  segment: { flexDirection: 'row', backgroundColor: colors.cardAlt, borderRadius: radius.md, padding: 3 },
  segItem: { flex: 1, paddingVertical: 7, alignItems: 'center', borderRadius: radius.sm },
  segActive: { backgroundColor: colors.border },
  segText: { fontSize: 12, color: colors.textDim, fontWeight: '600' },
  segTextActive: { color: colors.text },
  record: {
    flexDirection: 'row',
    paddingVertical: space(3),
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  date: { width: 52, fontSize: 13, color: colors.textDim, ...mono },
  sets: { flex: 1, fontSize: 14, color: colors.text, lineHeight: 20, ...mono },
});
