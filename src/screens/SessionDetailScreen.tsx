import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { exerciseName, findExercise } from '../data/exercises';
import { progressionLabel, suggestNextWeight } from '../logic/progression';
import { sessionVolume } from '../logic/session';
import { colors, mono, radius, space } from '../theme';
import type { Session } from '../types';
import { fmtDate, fmtDuration, fmtWeight } from '../utils/format';
import ExerciseHistory from './ExerciseHistory';

interface Props {
  session: Session;
  onBack: () => void;
  history: Session[];
  onDelete: () => void;
}

function fmtSet(weight: number, reps: number, extra?: number): string {
  return `${fmtWeight(weight)} × ${reps}${extra ? `+${extra}` : ''}`;
}

export default function SessionDetailScreen({ session, history, onBack, onDelete }: Props) {
  const [viewing, setViewing] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const insets = useSafeAreaInsets();
  const totalSets = session.exercises.reduce(
    (n, se) => n + se.sets.filter((s) => s.done).length,
    0
  );

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={onBack} hitSlop={8} style={styles.side}>
          <Text style={styles.back}>‹ 返回</Text>
        </Pressable>
        <Text style={styles.title}>训练详情</Text>
        <View style={styles.side} />
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: space(5),
          paddingBottom: insets.bottom + 32,
        }}
      >
        <View style={styles.hero}>
          <Text style={styles.heroName}>{session.templateName}</Text>
          <Text style={styles.heroDate}>{fmtDate(session.startedAt)}</Text>
          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text style={styles.statVal}>
                {session.endedAt ? fmtDuration(session.endedAt - session.startedAt) : '—'}
              </Text>
              <Text style={styles.statLabel}>用时</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statVal}>{Math.round(sessionVolume(session))}</Text>
              <Text style={styles.statLabel}>容量 kg</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statVal}>{totalSets}</Text>
              <Text style={styles.statLabel}>组数</Text>
            </View>
          </View>
        </View>

        {session.exercises.map((se) => {
          const ex = findExercise(se.exerciseId);
          const advice = suggestNextWeight(se);
          return (
            <View key={se.id} style={styles.card}>
              <View style={styles.exHead}>
                <Pressable style={{ flexShrink: 1 }} onPress={() => setViewing(se.exerciseId)}>
                  <Text style={styles.exName}>{exerciseName(se.exerciseId)} ›</Text>
                </Pressable>
                <View style={styles.chips}>
                  {se.repLow != null && se.repHigh != null && (
                    <Text style={styles.chip}>
                      {se.repLow}-{se.repHigh}
                    </Text>
                  )}
                  {se.progression && (
                    <Text style={[styles.chip, styles.chipAccent]}>{progressionLabel(se.progression)}</Text>
                  )}
                </View>
              </View>
              {se.note ? <Text style={styles.note}>{se.note}</Text> : null}

              <View style={styles.sets}>
                {se.sets.map((s, i) => (
                  <View key={s.id} style={styles.setRow}>
                    <Text style={styles.setIdx}>{i + 1}</Text>
                    <Text style={styles.setVal}>
                      {fmtSet(s.weight, s.reps, s.extraReps)}
                      <Text style={styles.setUnit}> kg{s.done ? '' : ' · 未打勾，不计入统计'}</Text>
                    </Text>
                  </View>
                ))}
              </View>

              {ex?.unilateral ? <Text style={styles.unilateral}>单边重量，容量按 ×2 计</Text> : null}
              {advice ? <Text style={styles.advice}>▶ {advice}</Text> : null}
            </View>
          );
        })}

        <Pressable style={styles.deleteBtn} onPress={() => (confirming ? onDelete() : setConfirming(true))}>
          <Text style={styles.deleteText}>{confirming ? '再点一次确认删除' : '删除这条记录'}</Text>
        </Pressable>
      </ScrollView>
      {viewing && <ExerciseHistory exerciseId={viewing} sessions={history} onClose={() => setViewing(null)} />}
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

  deleteBtn: { paddingVertical: space(4), alignItems: 'center' },
  deleteText: { color: colors.red, fontSize: 14, fontWeight: '600' },

  hero: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space(5),
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: space(4),
  },
  heroName: { fontSize: 24, fontWeight: '800', color: colors.text },
  heroDate: { fontSize: 13, color: colors.textDim, marginTop: 2 },
  stats: { flexDirection: 'row', marginTop: space(4) },
  stat: { flex: 1 },
  statVal: { fontSize: 20, fontWeight: '700', color: colors.accent, ...mono },
  statLabel: { fontSize: 11, color: colors.textDim, marginTop: 2 },

  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space(4),
    marginBottom: space(3),
    borderWidth: 1,
    borderColor: colors.border,
  },
  exHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  exName: { fontSize: 17, fontWeight: '700', color: colors.text, flexShrink: 1 },
  chips: { flexDirection: 'row', gap: 4, marginLeft: space(2) },
  chip: {
    fontSize: 11,
    color: colors.textDim,
    backgroundColor: colors.cardAlt,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  chipAccent: { color: colors.accent, backgroundColor: colors.accentSoft },
  note: { fontSize: 12, color: colors.textDim, marginTop: 4 },
  sets: { marginTop: space(3) },
  setRow: { flexDirection: 'row', alignItems: 'baseline', paddingVertical: 4 },
  setIdx: { width: 22, fontSize: 13, color: colors.textDim, ...mono },
  setVal: { fontSize: 16, fontWeight: '600', color: colors.text, ...mono },
  setUnit: { fontSize: 12, fontWeight: '400', color: colors.textDim },
  unilateral: { fontSize: 11, color: colors.textFaint, marginTop: space(2) },
  advice: { fontSize: 13, color: colors.blue, marginTop: space(3), lineHeight: 18 },
});
