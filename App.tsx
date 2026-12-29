import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import HomeScreen from './src/screens/HomeScreen';
import ImportScreen from './src/screens/ImportScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import SessionDetailScreen from './src/screens/SessionDetailScreen';
import TemplateEditScreen from './src/screens/TemplateEditScreen';
import TemplatesScreen from './src/screens/TemplatesScreen';
import WorkoutScreen from './src/screens/WorkoutScreen';
import { registerCustomExercise } from './src/data/exercises';
import { markDone, unlinkSession } from './src/logic/plan';
import { createSessionFromTemplate, prefillFromLast } from './src/logic/session';
import {
  loadActive,
  loadCustomExercises,
  loadPlan,
  loadPlanSettings,
  loadSessions,
  loadTemplates,
  loadWeights,
  saveWeights,
  saveActive,
  savePlan,
  savePlanSettings,
  saveSessions,
  saveTemplates,
} from './src/storage';
import { colors } from './src/theme';
import type { Plan, PlanSettings, Session, WorkoutTemplate } from './src/types';
import { dateKey } from './src/utils/date';
import { uid } from './src/utils/id';

type Route =
  | { name: 'home' }
  | { name: 'templates' }
  | { name: 'workout'; session: Session }
  | { name: 'history' }
  | { name: 'detail'; session: Session }
  | { name: 'import' }
  | { name: 'templateEdit'; template: WorkoutTemplate; isNew: boolean };

export default function App() {
  const [sessions, setSessions] = useState<Session[] | null>(null);
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [plan, setPlan] = useState<Plan>({});
  const [settings, setSettings] = useState<PlanSettings>({ weekdays: [], armDays: [] });
  const [selected, setSelected] = useState(() => dateKey(Date.now()));
  const [weights, setWeights] = useState<Record<string, number>>({});
  const [route, setRoute] = useState<Route>({ name: 'home' });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [loadedSessions, loadedTemplates, active, customs, loadedPlan, loadedSettings, loadedWeights] =
        await Promise.all([
        loadSessions(),
        loadTemplates(),
        loadActive(),
        loadCustomExercises(),
        loadPlan(),
        loadPlanSettings(),
        loadWeights(),
      ]);
      if (cancelled) return;
      // 自定义动作要先注册，历史记录里的自定义动作才能显示名称
      for (const ex of customs) registerCustomExercise(ex);
      setSessions(loadedSessions);
      setTemplates(loadedTemplates);
      setPlan(loadedPlan);
      setSettings(loadedSettings);
      setWeights(loadedWeights);
      // 有未完成的训练就直接恢复，避免误退出丢数据
      if (active) setRoute({ name: 'workout', session: active });
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const changePlan = useCallback((next: Plan) => {
    setPlan(next);
    void savePlan(next);
  }, []);

  const persist = (next: Session[]) => {
    setSessions(next);
    void saveSessions(next);
  };

  const goHome = () => setRoute({ name: 'home' });

  const startWorkout = (template: WorkoutTemplate, planDate?: string, planItemId?: string) => {
    const draft = {
      ...prefillFromLast(createSessionFromTemplate(template), sessions ?? []),
      ...(planDate ? { planDate, planItemId } : {}),
    };
    void saveActive(draft);
    setRoute({ name: 'workout', session: draft });
  };

  /** 训练完成和备忘录导入都走这里：保存记录并在日历上标记 */
  const addSession = (session: Session) => {
    persist([session, ...(sessions ?? []).filter((s) => s.id !== session.id)].sort((a, b) => b.startedAt - a.startedAt));
    changePlan(markDone(plan, session));
    setSelected(dateKey(session.startedAt));
    setRoute({ name: 'detail', session });
  };

  const deleteSession = (id: string) => {
    persist((sessions ?? []).filter((s) => s.id !== id));
    changePlan(unlinkSession(plan, id));
    goHome();
  };

  const updateTemplates = (next: WorkoutTemplate[]) => {
    setTemplates(next);
    void saveTemplates(next);
    setRoute({ name: 'templates' });
  };

  if (sessions === null) {
    return (
      <View style={styles.loading}>
        <StatusBar style="dark" />
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {route.name === 'home' && (
        <HomeScreen
          plan={plan}
          settings={settings}
          templates={templates}
          sessions={sessions}
          selected={selected}
          onSelect={setSelected}
          onPlanChange={changePlan}
          onSettingsChange={(v) => {
            setSettings(v);
            void savePlanSettings(v);
          }}
          onStart={startWorkout}
          onOpenSession={(session) => setRoute({ name: 'detail', session })}
          onTemplates={() => setRoute({ name: 'templates' })}
          onHistory={() => setRoute({ name: 'history' })}
          onImport={() => setRoute({ name: 'import' })}
          weights={weights}
          onChangeWeight={(date, value) => {
            const next = { ...weights };
            if (value == null) delete next[date];
            else next[date] = value;
            setWeights(next);
            void saveWeights(next);
          }}
        />
      )}
      {route.name === 'templates' && (
        <TemplatesScreen
          templates={templates}
          onBack={goHome}
          onStart={(t) => startWorkout(t)}
          onEdit={(template) => setRoute({ name: 'templateEdit', template, isNew: false })}
          onNew={() =>
            setRoute({ name: 'templateEdit', template: { id: uid(), name: '', exercises: [] }, isNew: true })
          }
        />
      )}
      {route.name === 'workout' && (
        <WorkoutScreen
          key={route.session.id}
          initial={route.session}
          history={sessions}
          onDraftChange={(s) => void saveActive(s)}
          onFinish={(session) => {
            void saveActive(null);
            addSession(session);
          }}
          onCancel={() => {
            void saveActive(null);
            goHome();
          }}
        />
      )}
      {route.name === 'history' && (
        <HistoryScreen
          sessions={sessions}
          onBack={goHome}
          onOpen={(session) => setRoute({ name: 'detail', session })}
        />
      )}
      {route.name === 'detail' && (
        <SessionDetailScreen
          session={route.session}
          history={sessions}
          onBack={goHome}
          onDelete={() => deleteSession(route.session.id)}
        />
      )}
      {route.name === 'import' && <ImportScreen templates={templates} onBack={goHome} onImport={addSession} />}
      {route.name === 'templateEdit' && (
        <TemplateEditScreen
          key={route.template.id}
          initial={route.template}
          isNew={route.isNew}
          onCancel={() => setRoute({ name: 'templates' })}
          onSave={(t) =>
            updateTemplates(
              templates.some((x) => x.id === t.id)
                ? templates.map((x) => (x.id === t.id ? t : x))
                : [...templates, t]
            )
          }
          onDelete={() => updateTemplates(templates.filter((x) => x.id !== route.template.id))}
        />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
