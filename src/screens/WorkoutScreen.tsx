import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, Vibration, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import SetRow, { type SetValues } from '../components/SetRow';
import { exerciseName } from '../data/exercises';
import { progressionLabel } from '../logic/progression';
import { colors, mono, radius, space } from '../theme';
import type { Exercise, Session, SessionExercise, WorkoutSet } from '../types';
import { fmtDuration, fmtSeconds } from '../utils/format';
import { uid } from '../utils/id';
import ExerciseHistory from './ExerciseHistory';
import ExercisePicker from './ExercisePicker';

interface Props {
  initial: Session;
  history: Session[];
  onDraftChange: (session: Session) => void;
  onFinish: (session: Session) => void;
  onCancel: () => void;
}

function buzz() {
  if (Platform.OS === 'web') return;
  Vibration.vibrate([0, 200, 100, 200]);
}

export default function WorkoutScreen({ initial, history, onDraftChange, onFinish, onCancel }: Props) {
  const insets = useSafeAreaInsets();
  const [session, setSession] = useState<Session>(initial);
  const [now, setNow] = useState(Date.now());
  const [rest, setRest] = useState<{ total: number; endsAt: number } | null>(null);
  const [rev, setRev] = useState(0);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [viewing, setViewing] = useState<string | null>(null);

  const draftRef = useRef(onDraftChange);
  draftRef.current = onDraftChange;
  useEffect(() => {
    draftRef.current(session);
  }, [session]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);

  const remaining = rest ? Math.max(0, Math.ceil((rest.endsAt - now) / 1000)) : 0;
  const beepedRef = useRef(0);
  useEffect(() => {
    if (rest && remaining <= 0 && beepedRef.current !== rest.endsAt) {
      beepedRef.current = rest.endsAt;
      buzz();
    }
  }, [rest, remaining]);

  const mutate = useCallback((fn: (s: Session) => Session) => {
    setSession((prev) => fn(prev));
  }, []);

  const startRest = (seconds: number) => {
    setRest({ total: seconds, endsAt: Date.now() + seconds * 1000 });
  };

  const shiftRest = (delta: number) => {
    setRest((r) => {
      if (!r) return r;
      return {
        total: Math.max(1, r.total + delta),
        endsAt: Math.max(Date.now(), r.endsAt + delta * 1000),
      };
    });
  };

  const patchSet = (seId: string, setId: string, patch: Partial<WorkoutSet>) => {
    mutate((s) => ({
      ...s,
      exercises: s.exercises.map((se) =>
        se.id !== seId
          ? se
          : { ...se, sets: se.sets.map((st) => (st.id === setId ? { ...st, ...patch } : st)) }
      ),
    }));
  };

  const handleToggle = (se: SessionExercise, st: WorkoutSet, v: SetValues) => {
    const willDone = !st.done;
    patchSet(se.id, st.id, {
      ...v,
      done: willDone,
      completedAt: willDone ? Date.now() : undefined,
    });
    if (willDone) startRest(se.restSec);
  };

  const addSet = (seId: string) => {
    mutate((s) => ({
      ...s,
      exercises: s.exercises.map((se) => {
        if (se.id !== seId) return se;
        const lastSet = se.sets[se.sets.length - 1];
        return {
          ...se,
          sets: [
            ...se.sets,
            {
              id: uid(),
              weight: lastSet?.weight ?? 0,
              reps: lastSet?.reps ?? 0,
              ...(lastSet?.extraReps ? { extraReps: lastSet.extraReps } : {}),
              done: false,
            },
          ],
        };
      }),
    }));
  };

  const removeSet = (seId: string) => {
    mutate((s) => ({
      ...s,
      exercises: s.exercises.map((se) =>
        se.id !== seId ? se : { ...se, sets: se.sets.slice(0, Math.max(1, se.sets.length - 1)) }
      ),
    }));
  };

  const adjustWeight = (seId: string, delta: number) => {
    mutate((s) => ({
      ...s,
      exercises: s.exercises.map((se) =>
        se.id !== seId
          ? se
          : {
              ...se,
              sets: se.sets.map((st) => ({
                ...st,
                weight: Math.max(0, Math.round((st.weight + delta) * 10) / 10),
              })),
            }
      ),
    }));
    setRev((r) => r + 1);
  };

  const finish = () => {
    onFinish({ ...session, endedAt: Date.now() });
  };

  const addExercise = (ex: Exercise) => {
    mutate((s) => ({
      ...s,
      exercises: [
        ...s.exercises,
        {
          id: uid(),
          exerciseId: ex.id,
          repLow: ex.defaultRepLow ?? 8,
          repHigh: ex.defaultRepHigh ?? 12,
          restSec: ex.defaultRestSec ?? 60,
          progression: 'reps',
          sets: Array.from({ length: 4 }, () => ({ id: uid(), weight: 0, reps: 0, done: false })),
        },
      ],
    }));
    setPickerOpen(false);
  };

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => setConfirmCancel(true)} hitSlop={8} style={styles.headerSide}>
          <Text style={styles.cancel}>取消</Text>
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{session.templateName}</Text>
          <Text style={styles.elapsed}>{fmtDuration(now - session.startedAt)}</Text>
        </View>
        <Pressable onPress={finish} style={[styles.finishBtn, styles.headerSide]}>
          <Text style={styles.finishText}>完成</Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingHorizontal: space(5),
          paddingBottom: rest ? 160 : insets.bottom + 40,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {session.exercises.map((se) => (
          <View key={se.id} style={styles.card}>
            <View style={styles.cardHead}>
              <Pressable style={{ flexShrink: 1 }} onPress={() => setViewing(se.exerciseId)}>
                <Text style={styles.exName}>{exerciseName(se.exerciseId)} ›</Text>
              </Pressable>
              <View style={styles.chips}>
                {se.repLow != null && se.repHigh != null && (
                  <Text style={styles.chip}>
                    {se.repLow}-{se.repHigh}
                  </Text>
                )}
                <Text style={styles.chip}>{se.restSec}s</Text>
                {se.progression && (
                  <Text style={[styles.chip, styles.chipAccent]}>{progressionLabel(se.progression)}</Text>
                )}
              </View>
            </View>
            {se.note ? <Text style={styles.note}>{se.note}</Text> : null}

            <View style={styles.cols}>
              <Text style={[styles.colLabel, { width: 20 }]}>#</Text>
              <Text style={[styles.colLabel, { width: 68, textAlign: 'center' }]}>重量kg</Text>
              <Text style={[styles.colLabel, { width: 60, textAlign: 'center' }]}>次数</Text>
              <Text style={[styles.colLabel, { width: 46, textAlign: 'center' }]}>+N</Text>
            </View>

            {se.sets.map((st, i) => (
              <SetRow
                key={`${st.id}:${rev}`}
                index={i}
                set={st}
                onCommit={(v) => patchSet(se.id, st.id, v)}
                onToggle={(v) => handleToggle(se, st, v)}
              />
            ))}

            <View style={styles.cardFooter}>
              <Pressable style={styles.footBtn} onPress={() => addSet(se.id)}>
                <Text style={styles.footBtnText}>＋ 加一组</Text>
              </Pressable>
              <Pressable style={styles.footBtn} onPress={() => adjustWeight(se.id, -2.5)}>
                <Text style={styles.footBtnText}>−2.5</Text>
              </Pressable>
              <Pressable style={styles.footBtn} onPress={() => adjustWeight(se.id, 2.5)}>
                <Text style={styles.footBtnText}>＋2.5</Text>
              </Pressable>
              {se.sets.length > 1 && (
                <Pressable style={styles.footBtn} onPress={() => removeSet(se.id)}>
                  <Text style={[styles.footBtnText, { color: colors.red }]}>删组</Text>
                </Pressable>
              )}
            </View>
          </View>
        ))}

        <Pressable
          onPress={() => setPickerOpen(true)}
          style={({ pressed }) => [styles.addExerciseBtn, pressed && { opacity: 0.7 }]}
        >
          <Text style={styles.addExerciseText}>＋ 添加其他动作</Text>
        </Pressable>
      </ScrollView>

      {rest && (
        <View style={[styles.restBar, { paddingBottom: insets.bottom + 12 }]}>
          <View style={styles.restProgressTrack}>
            <View
              style={[
                styles.restProgress,
                { width: `${Math.min(100, (remaining / Math.max(1, rest.total)) * 100)}%` },
              ]}
            />
          </View>
          <View style={styles.restTop}>
            <Text style={styles.restLabel}>{remaining > 0 ? '组间休息' : '休息结束'}</Text>
            <Text style={[styles.restTime, remaining === 0 && { color: colors.green }]}>
              {fmtSeconds(remaining)}
            </Text>
          </View>
          <View style={styles.restActions}>
            <Pressable style={styles.restBtn} onPress={() => shiftRest(-15)}>
              <Text style={styles.restBtnText}>−15s</Text>
            </Pressable>
            <Pressable style={styles.restBtn} onPress={() => shiftRest(15)}>
              <Text style={styles.restBtnText}>+15s</Text>
            </Pressable>
            <Pressable style={[styles.restBtn, styles.restSkip]} onPress={() => setRest(null)}>
              <Text style={styles.restBtnText}>跳过</Text>
            </Pressable>
          </View>
        </View>
      )}

      {confirmCancel && (
        <View style={styles.overlay}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>放弃这次训练？</Text>
            <Text style={styles.dialogText}>当前已记录的内容不会保存。</Text>
            <View style={styles.dialogActions}>
              <Pressable style={[styles.dialogBtn, styles.dialogBtnGhost]} onPress={() => setConfirmCancel(false)}>
                <Text style={styles.dialogBtnText}>继续训练</Text>
              </Pressable>
              <Pressable style={[styles.dialogBtn, styles.dialogBtnDanger]} onPress={onCancel}>
                <Text style={styles.dialogBtnText}>放弃</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}

      {viewing && <ExerciseHistory exerciseId={viewing} sessions={history} onClose={() => setViewing(null)} />}

      {pickerOpen && (
        <View style={styles.pickerOverlay}>
          <ExercisePicker
            existingIds={session.exercises.map((se) => se.exerciseId)}
            onClose={() => setPickerOpen(false)}
            onPick={addExercise}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space(5),
    paddingBottom: space(3),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  headerSide: { width: 72 },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: colors.text },
  elapsed: { fontSize: 22, fontWeight: '700', color: colors.accent, ...mono },
  cancel: { color: colors.textDim, fontSize: 15 },
  finishBtn: { alignItems: 'flex-end' },
  finishText: { color: colors.green, fontSize: 16, fontWeight: '700' },

  scroll: { flex: 1 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space(4),
    marginTop: space(4),
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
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
  cols: { flexDirection: 'row', alignItems: 'center', marginTop: space(3), paddingHorizontal: 10 },
  colLabel: { fontSize: 11, color: colors.textFaint },

  cardFooter: {
    flexDirection: 'row',
    gap: 6,
    marginTop: space(3),
    flexWrap: 'wrap',
  },
  footBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.sm,
    backgroundColor: colors.cardAlt,
  },
  footBtnText: { color: colors.textDim, fontSize: 13, fontWeight: '600' },

  addExerciseBtn: {
    marginTop: space(4),
    paddingVertical: space(4),
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    alignItems: 'center',
  },
  addExerciseText: { color: colors.accent, fontSize: 15, fontWeight: '700' },

  pickerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.bg,
  },

  restBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: space(5),
    paddingTop: space(3),
    borderTopWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  restProgressTrack: { height: 3, backgroundColor: colors.cardAlt, borderRadius: 2, overflow: 'hidden' },
  restProgress: { height: 3, backgroundColor: colors.accent },
  restTop: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: space(3),
  },
  restLabel: { fontSize: 13, color: colors.textDim, fontWeight: '600' },
  restTime: { fontSize: 40, fontWeight: '800', color: colors.text, ...mono },
  restActions: { flexDirection: 'row', gap: 8, marginTop: space(3) },
  restBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.cardAlt,
    alignItems: 'center',
  },
  restSkip: { backgroundColor: colors.accentSoft },
  restBtnText: { color: colors.text, fontSize: 14, fontWeight: '600' },

  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space(6),
  },
  dialog: {
    width: '100%',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space(5),
    borderWidth: 1,
    borderColor: colors.border,
  },
  dialogTitle: { fontSize: 17, fontWeight: '700', color: colors.text, marginBottom: space(2) },
  dialogText: { fontSize: 14, color: colors.textDim },
  dialogActions: { flexDirection: 'row', gap: 10, marginTop: space(5) },
  dialogBtn: { flex: 1, paddingVertical: 12, borderRadius: radius.md, alignItems: 'center' },
  dialogBtnGhost: { backgroundColor: colors.cardAlt },
  dialogBtnDanger: { backgroundColor: colors.red },
  dialogBtnText: { fontSize: 15, fontWeight: '700', color: colors.text },
});
