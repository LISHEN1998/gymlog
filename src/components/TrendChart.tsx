import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';

import type { TrendPoint } from '../logic/stats';
import { colors, space } from '../theme';
import { fmtShortDate, fmtThousands, fmtWeight } from '../utils/format';
import { buildScale } from '../utils/scale';

const HEIGHT = 160;
const PAD = { left: 44, right: 12, top: 10, bottom: 22 };

const fmtValue = (v: number) => (v >= 1000 ? fmtThousands(v) : fmtWeight(v));

export default function TrendChart({ points, unit }: { points: TrendPoint[]; unit: string }) {
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const selected = picked != null && picked < points.length ? picked : points.length - 1;
  const current = points[selected];
  const delta = selected > 0 ? Math.round((current.value - points[selected - 1].value) * 10) / 10 : null;

  const values = points.map((p) => p.value);
  const scale = buildScale(Math.min(...values), Math.max(...values));
  const plotW = Math.max(0, width - PAD.left - PAD.right);
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const inset = 6;
  const x = (i: number) =>
    points.length === 1
      ? PAD.left + plotW / 2
      : PAD.left + inset + (i * (plotW - inset * 2)) / (points.length - 1);
  const y = (v: number) => PAD.top + plotH - ((v - scale.lo) / (scale.hi - scale.lo)) * plotH;

  const pickNearest = (px: number) => {
    let best = 0;
    for (let i = 1; i < points.length; i++) {
      if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i;
    }
    setPicked(best);
  };

  return (
    <View>
      <View style={styles.readout}>
        <Text style={styles.value}>
          {fmtValue(current.value)}
          <Text style={styles.unit}> {unit}</Text>
        </Text>
        <Text style={styles.readoutMeta}>
          {fmtShortDate(current.ts)}
          {delta != null ? ` · 比上次 ${delta > 0 ? '+' : ''}${fmtWeight(delta)}` : ''}
        </Text>
      </View>

      <View style={{ height: HEIGHT }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && (
          <Svg width={width} height={HEIGHT}>
            {scale.ticks.map((t) => (
              <React.Fragment key={t}>
                <Line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} stroke={colors.border} strokeWidth={1} />
                <SvgText x={PAD.left - 6} y={y(t) + 4} fontSize={11} fill={colors.textDim} textAnchor="end">
                  {fmtValue(t)}
                </SvgText>
              </React.Fragment>
            ))}

            {points.length > 1 && (
              <Line x1={x(selected)} x2={x(selected)} y1={PAD.top} y2={PAD.top + plotH} stroke={colors.textFaint} strokeWidth={1} />
            )}

            {points.length > 1 && (
              <Polyline
                points={points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')}
                fill="none"
                stroke={colors.chartSeries}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            )}

            {points.map((p, i) => (
              <Circle
                key={p.sessionId}
                cx={x(i)}
                cy={y(p.value)}
                r={i === selected ? 6 : 4}
                fill={colors.chartSeries}
                stroke={colors.card}
                strokeWidth={2}
              />
            ))}

            <SvgText x={points.length === 1 ? x(0) : PAD.left} y={HEIGHT - 6} fontSize={11} fill={colors.textDim} textAnchor={points.length === 1 ? 'middle' : 'start'}>
              {fmtShortDate(points[0].ts)}
            </SvgText>
            {points.length > 1 && (
              <SvgText x={width - PAD.right} y={HEIGHT - 6} fontSize={11} fill={colors.textDim} textAnchor="end">
                {fmtShortDate(points[points.length - 1].ts)}
              </SvgText>
            )}
          </Svg>
        )}
        {/* 整块图都可点，自动吸附到最近的数据点 */}
        <Pressable
          accessibilityLabel="点按查看数据点"
          style={styles.hit}
          onPress={(e) => {
            // 手机端给 locationX；网页端的点击事件只有 offsetX
            const ne = e.nativeEvent as { locationX?: number; offsetX?: number };
            const px = ne.locationX ?? ne.offsetX;
            if (px != null) pickNearest(px);
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  readout: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: space(4),
    marginBottom: space(1),
  },
  value: { fontSize: 28, fontWeight: '700', color: colors.text },
  unit: { fontSize: 13, fontWeight: '400', color: colors.textDim },
  readoutMeta: { fontSize: 12, color: colors.textDim },
  hit: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
});
