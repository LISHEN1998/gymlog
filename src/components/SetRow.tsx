import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, mono, radius } from '../theme';
import type { WorkoutSet } from '../types';

export interface SetValues {
  weight: number;
  reps: number;
  extraReps?: number;
}

interface Props {
  index: number;
  set: WorkoutSet;
  onCommit: (values: SetValues) => void;
  onToggle: (values: SetValues) => void;
}

function parseNum(text: string): number {
  const n = parseFloat(text.replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

/**
 * 单组输入行：重量 | 次数 | +N | 完成。
 * 文本状态留在组件内部，失焦 / 勾选时才回写父组件，避免输入时被父级 state 打断。
 */
export default function SetRow({ index, set, onCommit, onToggle }: Props) {
  const [w, setW] = useState(set.weight > 0 ? String(set.weight) : '');
  const [r, setR] = useState(set.reps > 0 ? String(set.reps) : '');
  const [e, setE] = useState(set.extraReps ? String(set.extraReps) : '');

  const values = (): SetValues => {
    const extra = parseInt(e, 10);
    return {
      weight: parseNum(w),
      reps: parseInt(r, 10) || 0,
      ...(extra > 0 ? { extraReps: extra } : {}),
    };
  };

  return (
    <View style={[styles.row, set.done && styles.rowDone]}>
      <Text style={[styles.idx, set.done && styles.idxDone]}>{index + 1}</Text>

      <TextInput
        style={[styles.input, styles.weight]}
        value={w}
        onChangeText={setW}
        onBlur={() => onCommit(values())}
        placeholder="—"
        placeholderTextColor={colors.textFaint}
        keyboardType="decimal-pad"
        selectTextOnFocus
        maxLength={7}
      />
      <Text style={styles.x}>×</Text>
      <TextInput
        style={[styles.input, styles.reps]}
        value={r}
        onChangeText={setR}
        onBlur={() => onCommit(values())}
        placeholder="—"
        placeholderTextColor={colors.textFaint}
        keyboardType="number-pad"
        selectTextOnFocus
        maxLength={4}
      />
      <TextInput
        style={[styles.input, styles.extra]}
        value={e}
        onChangeText={setE}
        onBlur={() => onCommit(values())}
        placeholder="+"
        placeholderTextColor={colors.textFaint}
        keyboardType="number-pad"
        maxLength={3}
      />

      <Pressable
        onPress={() => onToggle(values())}
        hitSlop={8}
        style={[styles.check, set.done && styles.checkDone]}
      >
        <Text style={[styles.checkMark, set.done && styles.checkMarkDone]}>✓</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: radius.md,
    marginTop: 6,
  },
  rowDone: {
    backgroundColor: colors.greenSoft,
  },
  idx: {
    width: 20,
    fontSize: 13,
    color: colors.textDim,
    ...mono,
  },
  idxDone: {
    color: colors.green,
  },
  input: {
    backgroundColor: colors.cardAlt,
    borderRadius: radius.sm,
    color: colors.text,
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'center',
    paddingVertical: 7,
    ...mono,
  },
  weight: { width: 68 },
  reps: { width: 46 },
  extra: { width: 40, color: colors.blue, marginLeft: 6 },
  x: {
    color: colors.textFaint,
    fontSize: 14,
    marginHorizontal: 6,
  },
  check: {
    marginLeft: 'auto',
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDone: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  checkMark: {
    fontSize: 16,
    fontWeight: '800',
    color: 'transparent',
  },
  checkMarkDone: {
    color: '#FFFFFF',
  },
});
