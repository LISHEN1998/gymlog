import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import TrendChart from '../components/TrendChart';
import { weightSeries } from '../logic/stats';
import { colors, mono, space } from '../theme';
import { fmtDate, fmtWeight } from '../utils/format';

interface Props {
  weights: Record<string, number>;
  onClose: () => void;
}

/** 体重变化：曲线 + 每次记录。和动作历史一样盖在当前页面上 */
export default function WeightHistory({ weights, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const points = weightSeries(weights);

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={onClose} hitSlop={8} style={styles.side}>
          <Text style={styles.back}>‹ 返回</Text>
        </Pressable>
        <Text style={styles.title}>体重变化</Text>
        <View style={styles.side} />
      </View>
      <ScrollView contentContainerStyle={{ padding: space(5), paddingBottom: insets.bottom + 24 }}>
        {points.length === 0 ? (
          <Text style={styles.empty}>还没有体重记录。在日历里选一天，在「体重」里填一个数字保存。</Text>
        ) : (
          <>
            <TrendChart points={points} unit="kg" />
            {[...points].reverse().map((p) => (
              <View key={p.sessionId} style={styles.record}>
                <Text style={styles.date}>{fmtDate(p.ts).split(' ')[0]}</Text>
                <Text style={styles.value}>{fmtWeight(p.value)} kg</Text>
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
  record: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: space(3),
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  date: { fontSize: 14, color: colors.textDim, ...mono },
  value: { fontSize: 14, color: colors.text, fontWeight: '600', ...mono },
});
