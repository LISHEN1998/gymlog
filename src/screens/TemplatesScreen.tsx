import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius, space } from '../theme';
import type { WorkoutTemplate } from '../types';

interface Props {
  templates: WorkoutTemplate[];
  onBack: () => void;
  onStart: (template: WorkoutTemplate) => void;
  onEdit: (template: WorkoutTemplate) => void;
  onNew: () => void;
}

export default function TemplatesScreen({ templates, onBack, onStart, onEdit, onNew }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={onBack} hitSlop={8} style={styles.side}>
          <Text style={styles.back}>‹ 返回</Text>
        </Pressable>
        <Text style={styles.title}>训练模板</Text>
        <View style={styles.side} />
      </View>
      <ScrollView contentContainerStyle={{ padding: space(5), paddingBottom: insets.bottom + 24 }}>
        {templates.map((t) => (
          <View key={t.id} style={styles.card}>
            <Pressable style={styles.main} onPress={() => onStart(t)}>
              <Text style={styles.name}>{t.name}</Text>
              <Text style={styles.sub} numberOfLines={1}>
                {t.subtitle ?? `${t.exercises.length} 个动作`}
              </Text>
            </Pressable>
            <Pressable style={styles.editBtn} onPress={() => onEdit(t)}>
              <Text style={styles.editText}>编辑</Text>
            </Pressable>
          </View>
        ))}
        <Pressable style={styles.newBtn} onPress={onNew}>
          <Text style={styles.newText}>＋ 新建模板</Text>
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
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space(4),
    marginBottom: space(3),
    borderWidth: 1,
    borderColor: colors.border,
  },
  main: { flex: 1 },
  name: { fontSize: 19, fontWeight: '700', color: colors.text },
  sub: { fontSize: 13, color: colors.textDim, marginTop: 2 },
  editBtn: { marginLeft: space(3), padding: space(3), borderRadius: radius.sm, backgroundColor: colors.cardAlt },
  editText: { fontSize: 12, color: colors.textDim, fontWeight: '600' },
  newBtn: {
    paddingVertical: space(3.5),
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.accent,
    alignItems: 'center',
  },
  newText: { color: colors.accent, fontSize: 14, fontWeight: '700' },
});
