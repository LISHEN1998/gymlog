import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { exerciseName } from '../data/exercises';
import { colors, mono, radius, space } from '../theme';
import type { Exercise, PlanExercise, Progression, WorkoutTemplate } from '../types';
import { uid } from '../utils/id';
import ExercisePicker from './ExercisePicker';

interface Props {
  initial: WorkoutTemplate;
  isNew: boolean;
  onCancel: () => void;
  onSave: (t: WorkoutTemplate) => void;
  onDelete: () => void;
}

function clampInt(t: string, min: number, max: number, fallback: number): number {
  const n = parseInt(t, 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

interface EditorProps {
  item: PlanExercise;
  index: number;
  total: number;
  onChange: (patch: Partial<PlanExercise>) => void;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
}

function ExerciseEditor({ item, index, total, onChange, onRemove, onMove }: EditorProps) {
  const [low, setLow] = useState(String(item.repLow));
  const [high, setHigh] = useState(String(item.repHigh));
  const [rest, setRest] = useState(String(item.restSec));
  const [sets, setSets] = useState(String(item.targetSets ?? 4));
  const [note, setNote] = useState(item.note ?? '');

  return (
    <View style={styles.exCard}>
      <View style={styles.exHead}>
        <Text style={styles.exIndex}>{index + 1}</Text>
        <Text style={styles.exName} numberOfLines={1}>
          {exerciseName(item.exerciseId)}
        </Text>
        <View style={styles.exActions}>
          <Pressable
            disabled={index === 0}
            onPress={() => onMove(-1)}
            style={[styles.iconBtn, index === 0 && { opacity: 0.25 }]}
            hitSlop={6}
          >
            <Text style={styles.iconText}>↑</Text>
          </Pressable>
          <Pressable
            disabled={index === total - 1}
            onPress={() => onMove(1)}
            style={[styles.iconBtn, index === total - 1 && { opacity: 0.25 }]}
            hitSlop={6}
          >
            <Text style={styles.iconText}>↓</Text>
          </Pressable>
          <Pressable onPress={onRemove} style={styles.iconBtn} hitSlop={6}>
            <Text style={[styles.iconText, { color: colors.red }]}>删</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.fieldRow}>
        <Text style={styles.fieldLabel}>次数区间</Text>
        <TextInput
          style={styles.numInput}
          value={low}
          keyboardType="number-pad"
          maxLength={3}
          selectTextOnFocus
          onChangeText={(t) => {
            setLow(t);
            onChange({ repLow: clampInt(t, 1, 50, item.repLow) });
          }}
          onBlur={() => setLow(String(item.repLow))}
        />
        <Text style={styles.dash}>–</Text>
        <TextInput
          style={styles.numInput}
          value={high}
          keyboardType="number-pad"
          maxLength={3}
          selectTextOnFocus
          onChangeText={(t) => {
            setHigh(t);
            onChange({ repHigh: clampInt(t, 1, 50, item.repHigh) });
          }}
          onBlur={() => setHigh(String(item.repHigh))}
        />
        <Text style={styles.unit}>次</Text>
      </View>

      <View style={styles.fieldRow}>
        <Text style={styles.fieldLabel}>休息</Text>
        <TextInput
          style={[styles.numInput, { width: 52 }]}
          value={rest}
          keyboardType="number-pad"
          maxLength={3}
          selectTextOnFocus
          onChangeText={(t) => {
            setRest(t);
            onChange({ restSec: clampInt(t, 0, 600, item.restSec) });
          }}
          onBlur={() => setRest(String(item.restSec))}
        />
        <Text style={styles.unit}>秒</Text>

        <Text style={[styles.fieldLabel, { marginLeft: space(4) }]}>默认组数</Text>
        <TextInput
          style={styles.numInput}
          value={sets}
          keyboardType="number-pad"
          maxLength={2}
          selectTextOnFocus
          onChangeText={(t) => {
            setSets(t);
            onChange({ targetSets: clampInt(t, 1, 10, item.targetSets ?? 4) });
          }}
          onBlur={() => setSets(String(item.targetSets ?? 4))}
        />
        <Text style={styles.unit}>组</Text>
      </View>

      <View style={styles.fieldRow}>
        <Text style={styles.fieldLabel}>进阶策略</Text>
        {(['reps', 'weight'] as Progression[]).map((p) => {
          const active = item.progression === p;
          return (
            <Pressable
              key={p}
              onPress={() => onChange({ progression: p })}
              style={[styles.pchip, active && styles.pchipActive]}
            >
              <Text style={[styles.pchipText, active && styles.pchipTextActive]}>
                {p === 'reps' ? '加次' : '加重'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <TextInput
        style={styles.noteInput}
        value={note}
        onChangeText={(t) => {
          setNote(t);
          onChange({ note: t.trim() ? t : undefined });
        }}
        placeholder="备注（可选），如：单手重量 / 休息30s再继续做"
        placeholderTextColor={colors.textFaint}
      />
    </View>
  );
}

export default function TemplateEditScreen({ initial, isNew, onCancel, onSave, onDelete }: Props) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(initial.name);
  const [exercises, setExercises] = useState<PlanExercise[]>(initial.exercises);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const canSave = name.trim().length > 0 && exercises.length > 0;

  const updateExercise = (id: string, patch: Partial<PlanExercise>) => {
    setExercises((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const removeExercise = (id: string) => {
    setExercises((prev) => prev.filter((p) => p.id !== id));
  };

  const moveExercise = (id: string, dir: -1 | 1) => {
    setExercises((prev) => {
      const i = prev.findIndex((p) => p.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };

  const addExercise = (ex: Exercise) => {
    setExercises((prev) => [
      ...prev,
      {
        id: uid(),
        exerciseId: ex.id,
        repLow: ex.defaultRepLow ?? 8,
        repHigh: ex.defaultRepHigh ?? 12,
        restSec: ex.defaultRestSec ?? 60,
        progression: 'reps',
        targetSets: 4,
      },
    ]);
    setPickerOpen(false);
  };

  const save = () => {
    if (!canSave) return;
    onSave({
      ...initial,
      name: name.trim(),
      subtitle: undefined,
      exercises,
    });
  };

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={onCancel} hitSlop={8} style={styles.side}>
          <Text style={styles.cancel}>取消</Text>
        </Pressable>
        <Text style={styles.title}>{isNew ? '新建模板' : '编辑模板'}</Text>
        <Pressable onPress={save} disabled={!canSave} hitSlop={8} style={[styles.side, styles.sideRight]}>
          <Text style={[styles.saveText, !canSave && { opacity: 0.35 }]}>保存</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: space(5), paddingBottom: insets.bottom + 40 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.label}>模板名称</Text>
        <TextInput
          style={styles.nameInput}
          value={name}
          onChangeText={setName}
          placeholder="例如：胸 A / 推日"
          placeholderTextColor={colors.textFaint}
          maxLength={20}
        />

        <Text style={[styles.label, { marginTop: space(5) }]}>动作（{exercises.length}）</Text>

        {exercises.length === 0 && (
          <Text style={styles.emptyHint}>还没有动作，点下方按钮从动作库选择</Text>
        )}

        {exercises.map((item, i) => (
          <ExerciseEditor
            key={item.id}
            item={item}
            index={i}
            total={exercises.length}
            onChange={(patch) => updateExercise(item.id, patch)}
            onRemove={() => removeExercise(item.id)}
            onMove={(dir) => moveExercise(item.id, dir)}
          />
        ))}

        <Pressable style={styles.addBtn} onPress={() => setPickerOpen(true)}>
          <Text style={styles.addBtnText}>＋ 从动作库添加</Text>
        </Pressable>

        {!isNew && (
          <Pressable style={styles.deleteBtn} onPress={() => setConfirmDelete(true)}>
            <Text style={styles.deleteBtnText}>删除这个模板</Text>
          </Pressable>
        )}
      </ScrollView>

      {confirmDelete && (
        <View style={styles.overlay}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>删除「{initial.name}」？</Text>
            <Text style={styles.dialogText}>历史训练记录不受影响，只是模板列表里不再显示。</Text>
            <View style={styles.dialogActions}>
              <Pressable style={[styles.dialogBtn, styles.dialogBtnGhost]} onPress={() => setConfirmDelete(false)}>
                <Text style={styles.dialogBtnText}>保留</Text>
              </Pressable>
              <Pressable style={[styles.dialogBtn, styles.dialogBtnDanger]} onPress={onDelete}>
                <Text style={styles.dialogBtnText}>删除</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}

      {pickerOpen && (
        <View style={styles.pickerOverlay}>
          <ExercisePicker
            existingIds={exercises.map((p) => p.exerciseId)}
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
    justifyContent: 'space-between',
    paddingHorizontal: space(5),
    paddingBottom: space(3),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  side: { width: 72 },
  sideRight: { alignItems: 'flex-end' },
  cancel: { color: colors.textDim, fontSize: 15 },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },
  saveText: { color: colors.green, fontSize: 16, fontWeight: '700' },

  label: { fontSize: 13, color: colors.textDim, fontWeight: '600', marginBottom: space(2) },
  nameInput: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
    paddingHorizontal: space(4),
    paddingVertical: 11,
  },
  emptyHint: { fontSize: 13, color: colors.textFaint, marginTop: space(2) },

  exCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space(4),
    marginTop: space(3),
    borderWidth: 1,
    borderColor: colors.border,
  },
  exHead: { flexDirection: 'row', alignItems: 'center', marginBottom: space(3) },
  exIndex: { width: 20, fontSize: 13, color: colors.textDim, ...mono },
  exName: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.text },
  exActions: { flexDirection: 'row', gap: 6, marginLeft: space(2) },
  iconBtn: {
    minWidth: 30,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: radius.sm,
    backgroundColor: colors.cardAlt,
    alignItems: 'center',
  },
  iconText: { fontSize: 13, fontWeight: '700', color: colors.textDim },

  fieldRow: { flexDirection: 'row', alignItems: 'center', marginTop: space(2) },
  fieldLabel: { fontSize: 12, color: colors.textDim, marginRight: space(2), width: 56 },
  numInput: {
    backgroundColor: colors.cardAlt,
    borderRadius: radius.sm,
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    paddingVertical: 6,
    width: 44,
    ...mono,
  },
  dash: { color: colors.textFaint, marginHorizontal: 4 },
  unit: { color: colors.textDim, fontSize: 12, marginLeft: 4 },

  pchip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.xl,
    backgroundColor: colors.cardAlt,
    marginRight: 6,
  },
  pchipActive: { backgroundColor: colors.accentSoft },
  pchipText: { fontSize: 12, color: colors.textDim, fontWeight: '600' },
  pchipTextActive: { color: colors.accent },

  noteInput: {
    marginTop: space(3),
    backgroundColor: colors.cardAlt,
    borderRadius: radius.sm,
    color: colors.text,
    fontSize: 13,
    paddingHorizontal: space(3),
    paddingVertical: 8,
  },

  addBtn: {
    marginTop: space(4),
    paddingVertical: space(4),
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    alignItems: 'center',
  },
  addBtnText: { color: colors.accent, fontSize: 15, fontWeight: '700' },

  deleteBtn: { marginTop: space(8), paddingVertical: space(3), alignItems: 'center' },
  deleteBtnText: { color: colors.red, fontSize: 14, fontWeight: '600' },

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
  dialogText: { fontSize: 14, color: colors.textDim, lineHeight: 20 },
  dialogActions: { flexDirection: 'row', gap: 10, marginTop: space(5) },
  dialogBtn: { flex: 1, paddingVertical: 12, borderRadius: radius.md, alignItems: 'center' },
  dialogBtnGhost: { backgroundColor: colors.cardAlt },
  dialogBtnDanger: { backgroundColor: colors.red },
  dialogBtnText: { fontSize: 15, fontWeight: '700', color: colors.text },

  pickerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.bg,
  },
});
