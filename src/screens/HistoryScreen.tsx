import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { completedSetCount, sessionVolume } from '../logic/session';
import { colors, mono, radius, space } from '../theme';
import type { Session } from '../types';
import { fmtDate, fmtDuration } from '../utils/format';

interface Props {
  sessions: Session[];
  onBack: () => void;
  onOpen: (session: Session) => void;
}

export default function HistoryScreen({ sessions, onBack, onOpen }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={onBack} hitSlop={8} style={styles.side}>
          <Text style={styles.back}>‹ 返回</Text>
        </Pressable>
        <Text style={styles.title}>训练历史</Text>
        <View style={styles.side} />
      </View>

      <FlatList
        data={sessions}
        keyExtractor={(s) => s.id}
        contentContainerStyle={{ padding: space(5), paddingBottom: insets.bottom + 24 }}
        ListEmptyComponent={<Text style={styles.empty}>还没有训练记录</Text>}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => onOpen(item)}
            style={({ pressed }) => [styles.card, pressed && { opacity: 0.75 }]}
          >
            <View style={styles.row}>
              <Text style={styles.name}>{item.templateName}</Text>
              <Text style={styles.date}>{fmtDate(item.startedAt)}</Text>
            </View>
            <Text style={styles.meta}>
              {item.endedAt ? fmtDuration(item.endedAt - item.startedAt) : '未完成'} · 容量{' '}
              {Math.round(sessionVolume(item))} kg · {completedSetCount(item)} 组
            </Text>
          </Pressable>
        )}
      />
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
  empty: { color: colors.textDim, textAlign: 'center', marginTop: space(16), fontSize: 15 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space(4),
    marginBottom: space(3),
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  name: { fontSize: 17, fontWeight: '700', color: colors.text },
  date: { fontSize: 12, color: colors.textDim },
  meta: { fontSize: 13, color: colors.textDim, marginTop: space(2), ...mono },
});
