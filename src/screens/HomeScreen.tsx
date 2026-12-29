import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { generateMonth, nextInCycle, planItem, postpone, restItem, setDayItems, CYCLE } from '../logic/plan';
import { completedSetCount } from '../logic/session';
import { colors, mono, radius, space } from '../theme';
import type { Plan, PlanItem, PlanSettings, Session, WorkoutTemplate } from '../types';
import { dateKey, monthGrid, parseKey, WEEK_LABELS } from '../utils/date';
import { fmtWeight } from '../utils/format';
import WeightHistory from './WeightHistory';

interface Props {
  plan: Plan;
  settings: PlanSettings;
  templates: WorkoutTemplate[];
  sessions: Session[];
  selected: string;
  onSelect: (date: string) => void;
  onPlanChange: (plan: Plan) => void;
  onSettingsChange: (v: PlanSettings) => void;
  onStart: (template: WorkoutTemplate, date: string, itemId: string) => void;
  onOpenSession: (session: Session) => void;
  onTemplates: () => void;
  onHistory: () => void;
  onImport: () => void;
  weights: Record<string, number>;
  onChangeWeight: (date: string, value: number | null) => void;
}

/** 日历格子里的短标签 */
const short = (label: string) => (label === '手臂' ? '臂' : label.replace(/\s/g, '').slice(0, 3));
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

export default function HomeScreen(props: Props) {
  const { plan, settings, templates, sessions, selected, onSelect, onPlanChange, weights } = props;
  const insets = useSafeAreaInsets();
  const today = dateKey(Date.now());
  const [view, setView] = useState(() => {
    const d = parseKey(selected);
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  /** 选择器：新增传 'add'，修改传计划项 id */
  const [picking, setPicking] = useState<string | null>(null);
  const [genStart, setGenStart] = useState<string | null>(null);
  const [weightOpen, setWeightOpen] = useState(false);
  const [weightText, setWeightText] = useState('');

  useEffect(() => {
    const w = weights[selected];
    setWeightText(w != null ? String(w) : '');
  }, [selected, weights]);

  const saveWeight = () => {
    const raw = weightText.trim().replace(',', '.');
    if (!raw) {
      props.onChangeWeight(selected, null);
      return;
    }
    const v = parseFloat(raw);
    if (Number.isFinite(v) && v > 0 && v < 500) props.onChangeWeight(selected, Math.round(v * 10) / 10);
  };

  const items = plan[selected]?.items ?? [];
  const linked = new Set(items.map((i) => i.sessionId).filter(Boolean));
  const extra = sessions.filter((s) => dateKey(s.startedAt) === selected && !linked.has(s.id));

  const monthKey = dateKey(new Date(view.y, view.m, 1)).slice(0, 7);
  const genFrom = today.startsWith(monthKey) ? today : monthKey > today.slice(0, 7) ? `${monthKey}-01` : null;

  const shiftMonth = (n: number) => {
    const d = new Date(view.y, view.m + n, 1);
    setView({ y: d.getFullYear(), m: d.getMonth() });
    const key = dateKey(d);
    onSelect(today.startsWith(key.slice(0, 7)) ? today : key);
    setGenStart(null);
    setPicking(null);
  };

  const choose = (item: PlanItem) => {
    const next = picking === 'add' ? [...items, item] : items.map((i) => (i.id === picking ? item : i));
    onPlanChange(setDayItems(plan, selected, next));
    setPicking(null);
  };

  const cellLabels = (date: string) => {
    const planned = plan[date]?.items ?? [];
    const ids = new Set(planned.map((i) => i.sessionId));
    const logged = sessions.filter((s) => dateKey(s.startedAt) === date && !ids.has(s.id));
    return [
      ...planned.map((i) => ({
        key: i.id,
        text: i.done ? `✓${short(i.label)}` : i.kind === 'rest' ? '休' : short(i.label),
        color: i.done ? colors.green : i.kind === 'rest' || date < today ? colors.textFaint : colors.accent,
      })),
      ...logged.map((s) => ({ key: s.id, text: `✓${short(s.templateName)}`, color: colors.green })),
    ];
  };

  const toggleDay = (field: keyof PlanSettings, day: number) => {
    const list = settings[field];
    props.onSettingsChange({
      ...settings,
      [field]: list.includes(day) ? list.filter((d) => d !== day) : [...list, day],
    });
  };

  const sel = parseKey(selected);
  const canPostpone = items.some((i) => !i.done && !!i.templateId && CYCLE.includes(i.templateId));

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
        paddingTop: insets.top + space(4),
        paddingBottom: insets.bottom + space(8),
        paddingHorizontal: space(4),
      }}
    >
      <View style={styles.header}>
        <Text style={styles.title}>肌记</Text>
        <View style={styles.headerBtns}>
          {[
            ['模板', props.onTemplates],
            ['历史', props.onHistory],
            ['导入', props.onImport],
          ].map(([label, fn]) => (
            <Pressable key={label as string} onPress={fn as () => void} style={styles.headerBtn}>
              <Text style={styles.headerBtnText}>{label as string}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.monthRow}>
          <Pressable onPress={() => shiftMonth(-1)} hitSlop={10} accessibilityLabel="上个月">
            <Text style={styles.arrow}>‹</Text>
          </Pressable>
          <Text style={styles.monthText}>
            {view.y}年{view.m + 1}月
          </Text>
          <Pressable onPress={() => shiftMonth(1)} hitSlop={10} accessibilityLabel="下个月">
            <Text style={styles.arrow}>›</Text>
          </Pressable>
        </View>
        <View style={styles.grid}>
          {WEEK_ORDER.map((d) => (
            <Text key={d} style={styles.weekLabel}>
              {WEEK_LABELS[d]}
            </Text>
          ))}
          {monthGrid(view.y, view.m).map((date, i) =>
            date ? (
              <Pressable
                key={date}
                accessibilityLabel={date}
                onPress={() => {
                  onSelect(date);
                  setPicking(null);
                  setGenStart(null);
                }}
                style={[styles.cell, date === selected && styles.cellSelected]}
              >
                <Text style={[styles.dayNum, date === today && styles.dayToday]}>{Number(date.slice(8))}</Text>
                {cellLabels(date).map((l) => (
                  <Text key={l.key} numberOfLines={1} style={[styles.cellTag, { color: l.color }]}>
                    {l.text}
                  </Text>
                ))}
                {weights[date] != null && (
                  <Pressable
                    onPress={() => {
                      onSelect(date);
                      setWeightOpen(true);
                    }}
                    hitSlop={4}
                  >
                    <Text style={styles.cellWeight}>{fmtWeight(weights[date])}</Text>
                  </Pressable>
                )}
              </Pressable>
            ) : (
              <View key={`empty-${i}`} style={styles.cell} />
            )
          )}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.dayTitle}>
          {sel.getMonth() + 1}月{sel.getDate()}日 周{WEEK_LABELS[sel.getDay()]}
          {selected === today ? ' · 今天' : ''}
        </Text>

        {items.length === 0 && extra.length === 0 && <Text style={styles.empty}>这天还没有安排</Text>}

        {items.map((item) => {
          const template = templates.find((t) => t.id === item.templateId);
          const session = sessions.find((s) => s.id === item.sessionId);
          return (
            <View key={item.id} style={styles.item}>
              <Text style={styles.itemName} numberOfLines={1}>
                {item.label}
                {item.done ? <Text style={styles.doneText}>  ✓ 已练</Text> : null}
              </Text>
              {session ? (
                <Pressable style={styles.smallBtn} onPress={() => props.onOpenSession(session)}>
                  <Text style={styles.smallText}>查看</Text>
                </Pressable>
              ) : (
                template &&
                !item.done && (
                  <Pressable
                    style={[styles.smallBtn, styles.startBtn]}
                    onPress={() => props.onStart(template, selected, item.id)}
                  >
                    <Text style={[styles.smallText, { color: colors.accent }]}>开始</Text>
                  </Pressable>
                )
              )}
              {!item.done && (
                <Pressable style={styles.smallBtn} onPress={() => setPicking(item.id)}>
                  <Text style={styles.smallText}>改</Text>
                </Pressable>
              )}
              <Pressable
                style={styles.smallBtn}
                onPress={() => onPlanChange(setDayItems(plan, selected, items.filter((i) => i.id !== item.id)))}
              >
                <Text style={[styles.smallText, { color: colors.red }]}>删</Text>
              </Pressable>
            </View>
          );
        })}

        {extra.map((s) => (
          <View key={s.id} style={styles.item}>
            <Text style={styles.itemName}>
              {s.templateName}
              <Text style={styles.doneText}>  ✓ {completedSetCount(s)} 组</Text>
            </Text>
            <Pressable style={styles.smallBtn} onPress={() => props.onOpenSession(s)}>
              <Text style={styles.smallText}>查看</Text>
            </Pressable>
          </View>
        ))}

        <View style={styles.weightRow}>
          <Text style={styles.weightLabel}>体重</Text>
          <TextInput
            style={styles.weightInput}
            value={weightText}
            onChangeText={setWeightText}
            placeholder="—"
            placeholderTextColor={colors.textFaint}
            keyboardType="decimal-pad"
            maxLength={5}
          />
          <Text style={styles.weightUnit}>kg</Text>
          <Pressable style={styles.smallBtn} onPress={saveWeight}>
            <Text style={styles.smallText}>保存</Text>
          </Pressable>
          {weights[selected] != null && (
            <Pressable style={[styles.smallBtn, styles.startBtn]} onPress={() => setWeightOpen(true)}>
              <Text style={[styles.smallText, { color: colors.accent }]}>变化曲线</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.actions}>
          <Pressable style={styles.action} onPress={() => setPicking('add')}>
            <Text style={styles.actionText}>＋ 添加安排</Text>
          </Pressable>
          {canPostpone && (
            <Pressable style={styles.action} onPress={() => onPlanChange(postpone(plan, selected, settings))}>
              <Text style={styles.actionText}>练不了，顺延</Text>
            </Pressable>
          )}
        </View>

        {picking && (
          <View style={styles.picker}>
            {templates.map((t) => (
              <Pressable key={t.id} style={styles.chip} onPress={() => choose(planItem(t))}>
                <Text style={styles.chipText}>{t.name}</Text>
              </Pressable>
            ))}
            <Pressable style={styles.chip} onPress={() => choose(restItem())}>
              <Text style={styles.chipText}>休息</Text>
            </Pressable>
            <Pressable style={styles.chip} onPress={() => setPicking(null)}>
              <Text style={[styles.chipText, { color: colors.textDim }]}>取消</Text>
            </Pressable>
          </View>
        )}
      </View>

      {genFrom && genStart === null && (
        <Pressable
          style={styles.genBtn}
          onPress={() => setGenStart(nextInCycle(plan, sessions, genFrom, today))}
        >
          <Text style={styles.genBtnText}>生成 {view.m + 1} 月训练计划</Text>
        </Pressable>
      )}

      {genFrom && genStart !== null && (
        <View style={styles.card}>
          {(
            [
              ['weekdays', '训练日（胸背肩 / 胸背腿 轮换）'],
              ['armDays', '加练手臂'],
            ] as const
          ).map(([field, label]) => (
            <View key={field}>
              <Text style={styles.formLabel}>{label}</Text>
              <View style={styles.weekRow}>
                {WEEK_ORDER.map((d) => {
                  const on = settings[field].includes(d);
                  return (
                    <Pressable key={d} onPress={() => toggleDay(field, d)} style={[styles.dayChip, on && styles.chipOn]}>
                      <Text style={[styles.chipText, on && { color: colors.accent }]}>{WEEK_LABELS[d]}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}
          <Text style={styles.formLabel}>从哪个开始</Text>
          <View style={styles.picker}>
            {templates
              .filter((t) => CYCLE.includes(t.id))
              .sort((a, b) => CYCLE.indexOf(a.id) - CYCLE.indexOf(b.id))
              .map((t) => (
                <Pressable key={t.id} onPress={() => setGenStart(t.id)} style={[styles.chip, genStart === t.id && styles.chipOn]}>
                  <Text style={[styles.chipText, genStart === t.id && { color: colors.accent }]}>{t.name}</Text>
                </Pressable>
              ))}
          </View>
          <Text style={styles.hint}>
            从 {Number(genFrom.slice(5, 7))}/{Number(genFrom.slice(8))} 排到月底。手动添加和已练的安排保留，之前生成但没练的会重排。
          </Text>
          <View style={styles.actions}>
            <Pressable style={styles.action} onPress={() => setGenStart(null)}>
              <Text style={styles.actionText}>取消</Text>
            </Pressable>
            <Pressable
              style={[styles.action, styles.startBtn]}
              onPress={() => {
                onPlanChange(generateMonth(plan, sessions, templates, settings, genFrom, genStart));
                setGenStart(null);
              }}
            >
              <Text style={[styles.actionText, { color: colors.accent }]}>确认生成</Text>
            </Pressable>
          </View>
        </View>
      )}
      </ScrollView>
      {weightOpen && <WeightHistory weights={weights} onClose={() => setWeightOpen(false)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1 },
  cellWeight: { fontSize: 10, fontWeight: '700', color: colors.blue, marginTop: 1, ...mono },
  weightRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: space(3) },
  weightLabel: { color: colors.textDim, fontSize: 13, fontWeight: '600' },
  weightInput: {
    width: 62,
    backgroundColor: colors.cardAlt,
    borderRadius: radius.sm,
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    paddingVertical: 7,
    ...mono,
  },
  weightUnit: { color: colors.textDim, fontSize: 12, marginRight: 'auto' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space(4) },
  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  headerBtns: { flexDirection: 'row', gap: 8 },
  headerBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.xl, backgroundColor: colors.card },
  headerBtnText: { color: colors.text, fontSize: 13, fontWeight: '600' },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space(3),
    marginBottom: space(3),
    borderWidth: 1,
    borderColor: colors.border,
  },
  monthRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space(2) },
  arrow: { color: colors.text, fontSize: 26, paddingHorizontal: space(3) },
  monthText: { color: colors.text, fontSize: 16, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: space(1) },
  weekLabel: { width: `${100 / 7}%`, textAlign: 'center', fontSize: 11, color: colors.textFaint, marginBottom: 4 },
  cell: {
    width: `${100 / 7}%`,
    minHeight: 52,
    alignItems: 'center',
    paddingVertical: 3,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cellSelected: { borderColor: colors.accent, backgroundColor: colors.cardAlt },
  dayNum: { fontSize: 13, color: colors.text, ...mono },
  dayToday: { color: colors.accent, fontWeight: '800', textDecorationLine: 'underline' },
  cellTag: { fontSize: 10, fontWeight: '600', marginTop: 1 },

  dayTitle: { color: colors.text, fontSize: 15, fontWeight: '700' },
  empty: { color: colors.textDim, fontSize: 13, marginTop: space(2) },
  item: { flexDirection: 'row', alignItems: 'center', marginTop: space(2), gap: 6 },
  itemName: { flex: 1, color: colors.text, fontSize: 17, fontWeight: '600' },
  doneText: { color: colors.green, fontSize: 12 },
  smallBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.sm, backgroundColor: colors.cardAlt },
  startBtn: { backgroundColor: colors.accentSoft },
  smallText: { color: colors.textDim, fontSize: 13, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 8, marginTop: space(3) },
  action: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.cardAlt,
    alignItems: 'center',
  },
  actionText: { color: colors.text, fontSize: 13, fontWeight: '600' },
  picker: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: space(2) },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.xl, backgroundColor: colors.cardAlt },
  chipOn: { backgroundColor: colors.accentSoft },
  chipText: { color: colors.text, fontSize: 13, fontWeight: '600' },

  genBtn: {
    paddingVertical: space(3.5),
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.accent,
    alignItems: 'center',
  },
  genBtnText: { color: colors.accent, fontSize: 14, fontWeight: '700' },
  formLabel: { color: colors.textDim, fontSize: 12, fontWeight: '600', marginTop: space(2), marginBottom: space(1) },
  weekRow: { flexDirection: 'row', gap: 6 },
  dayChip: { flex: 1, paddingVertical: 8, borderRadius: radius.sm, backgroundColor: colors.cardAlt, alignItems: 'center' },
  hint: { color: colors.textDim, fontSize: 12, marginTop: space(3), lineHeight: 18 },
});
