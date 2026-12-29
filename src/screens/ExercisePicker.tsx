import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  allExercises,
  getCustomExercises,
  registerCustomExercise,
} from '../data/exercises';
import { saveCustomExercises } from '../storage';
import { colors, mono, radius, space } from '../theme';
import type { Equipment, Exercise, MuscleGroup } from '../types';
import { uid } from '../utils/id';

const MUSCLES: Array<MuscleGroup | '全部'> = ['全部', '胸', '背', '肩', '手臂', '腿', '臀', '核心', '其他'];
const EQUIPMENTS: Equipment[] = ['杠铃', '哑铃', '史密斯', '器械', '绳索', '自重', '其他'];

interface Props {
  onClose: () => void;
  onPick: (exercise: Exercise) => void;
  existingIds: string[];
}

export default function ExercisePicker({ onClose, onPick, existingIds }: Props) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState<MuscleGroup | '全部'>('全部');
  const [creating, setCreating] = useState(false);

  // 新建自定义动作
  const [newName, setNewName] = useState('');
  const [newMuscle, setNewMuscle] = useState<MuscleGroup>('胸');
  const [newEquip, setNewEquip] = useState<Equipment>('器械');

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allExercises().filter((e) => {
      if (muscle !== '全部' && e.muscle !== muscle) return false;
      if (q && !e.name.toLowerCase().includes(q) && !e.equipment.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [query, muscle]);

  const createCustom = () => {
    const name = newName.trim();
    if (!name) return;
    const ex = registerCustomExercise({
      id: `custom-${uid()}`,
      name,
      muscle: newMuscle,
      equipment: newEquip,
      defaultRepLow: 8,
      defaultRepHigh: 12,
      defaultRestSec: 60,
    });
    void saveCustomExercises(getCustomExercises());
    onPick(ex);
  };

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={onClose} hitSlop={8} style={styles.side}>
          <Text style={styles.cancel}>取消</Text>
        </Pressable>
        <Text style={styles.title}>选择动作</Text>
        <View style={styles.side} />
      </View>

      <View style={styles.searchWrap}>
        <TextInput
          style={styles.search}
          value={query}
          onChangeText={setQuery}
          placeholder="搜索动作或器材，如：划船 / 哑铃"
          placeholderTextColor={colors.textFaint}
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        style={styles.chipsWrap}
      >
        {MUSCLES.map((m) => {
          const active = m === muscle;
          return (
            <Pressable
              key={m}
              onPress={() => setMuscle(m)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{m}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {creating ? (
        <ScrollView
          contentContainerStyle={{ padding: space(5), paddingBottom: insets.bottom + 24 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.formLabel}>动作名称</Text>
          <TextInput
            style={styles.formInput}
            value={newName}
            onChangeText={setNewName}
            placeholder="例如：坐姿夹胸"
            placeholderTextColor={colors.textFaint}
          />

          <Text style={styles.formLabel}>主要肌群</Text>
          <View style={styles.wrapChips}>
            {MUSCLES.filter((m) => m !== '全部').map((m) => (
              <Pressable
                key={m}
                onPress={() => setNewMuscle(m as MuscleGroup)}
                style={[styles.chip, newMuscle === m && styles.chipActive]}
              >
                <Text style={[styles.chipText, newMuscle === m && styles.chipTextActive]}>{m}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.formLabel}>器材</Text>
          <View style={styles.wrapChips}>
            {EQUIPMENTS.map((e) => (
              <Pressable
                key={e}
                onPress={() => setNewEquip(e)}
                style={[styles.chip, newEquip === e && styles.chipActive]}
              >
                <Text style={[styles.chipText, newEquip === e && styles.chipTextActive]}>{e}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.formActions}>
            <Pressable style={[styles.formBtn, styles.formBtnGhost]} onPress={() => setCreating(false)}>
              <Text style={styles.formBtnText}>返回列表</Text>
            </Pressable>
            <Pressable
              style={[styles.formBtn, styles.formBtnPrimary, !newName.trim() && { opacity: 0.4 }]}
              disabled={!newName.trim()}
              onPress={createCustom}
            >
              <Text style={styles.formBtnText}>创建并添加</Text>
            </Pressable>
          </View>
        </ScrollView>
      ) : (
        <FlatList
          data={list}
          keyExtractor={(e) => e.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: space(5), paddingBottom: insets.bottom + 24 }}
          ListHeaderComponent={
            <Pressable style={styles.newBtn} onPress={() => setCreating(true)}>
              <Text style={styles.newBtnText}>＋ 新建自定义动作</Text>
            </Pressable>
          }
          ListEmptyComponent={<Text style={styles.empty}>没有匹配的动作</Text>}
          renderItem={({ item }) => {
            const added = existingIds.includes(item.id);
            return (
              <Pressable
                onPress={() => onPick(item)}
                style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
              >
                <View style={styles.rowLeft}>
                  <Text style={styles.rowName}>{item.name}</Text>
                  <Text style={styles.rowMeta}>
                    {item.muscle} · {item.equipment}
                    {item.defaultRepLow != null && item.defaultRepHigh != null
                      ? ` · ${item.defaultRepLow}-${item.defaultRepHigh}次`
                      : ''}
                    {item.defaultRestSec != null ? ` · ${item.defaultRestSec}s` : ''}
                  </Text>
                </View>
                {added && <Text style={styles.addedTag}>已添加</Text>}
                <Text style={styles.plus}>＋</Text>
              </Pressable>
            );
          }}
        />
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
  cancel: { color: colors.textDim, fontSize: 15 },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },

  searchWrap: { paddingHorizontal: space(5), paddingTop: space(4) },
  search: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    fontSize: 15,
    paddingHorizontal: space(4),
    paddingVertical: 10,
  },
  chipsWrap: { marginTop: space(3), flexGrow: 0 },
  chips: { paddingHorizontal: space(5), gap: 8, paddingBottom: space(2) },
  wrapChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: space(2) },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.xl,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  chipText: { color: colors.textDim, fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: colors.accent },

  newBtn: {
    paddingVertical: space(3),
    marginTop: space(3),
    marginBottom: space(1),
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    alignItems: 'center',
  },
  newBtnText: { color: colors.textDim, fontSize: 14, fontWeight: '600' },
  empty: { color: colors.textDim, textAlign: 'center', marginTop: space(12), fontSize: 14 },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingHorizontal: space(4),
    paddingVertical: space(3),
    marginTop: space(2),
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowLeft: { flex: 1 },
  rowName: { fontSize: 16, fontWeight: '700', color: colors.text },
  rowMeta: { fontSize: 12, color: colors.textDim, marginTop: 2, ...mono },
  addedTag: { fontSize: 11, color: colors.textFaint, marginRight: space(2) },
  plus: { fontSize: 20, color: colors.accent, fontWeight: '700' },

  formLabel: { fontSize: 13, color: colors.textDim, fontWeight: '600', marginTop: space(4), marginBottom: space(2) },
  formInput: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    fontSize: 16,
    paddingHorizontal: space(4),
    paddingVertical: 10,
  },
  formActions: { flexDirection: 'row', gap: 10, marginTop: space(6) },
  formBtn: { flex: 1, paddingVertical: 13, borderRadius: radius.md, alignItems: 'center' },
  formBtnGhost: { backgroundColor: colors.cardAlt },
  formBtnPrimary: { backgroundColor: colors.accent },
  formBtnText: { color: colors.text, fontSize: 15, fontWeight: '700' },
});
