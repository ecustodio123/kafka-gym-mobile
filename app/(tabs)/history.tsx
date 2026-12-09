import { useCallback, useMemo, useState } from 'react';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useStore } from '../../src/database';
import { addCalendarDays, calendarDayKey, fullDayLabel, groupSessionsByDay, historyDayLabel, historyWeek, trainingSummary, weekLabel } from '../../src/history-calendar';
import { HistoryCalendar } from '../../src/history-calendar-view';
import { dateInWeek, days } from '../../src/model';
import type { SessionSummary } from '../../src/model';
import { SessionCard } from '../../src/routine-ui';
import { colors, Empty, Heading, IconButton, Page, s } from '../../src/ui';

export default function HistoryScreen() {
  const store = useStore();
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [today, setToday] = useState(() => new Date());
  const [selection, setSelection] = useState<Date | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  useFocusEffect(useCallback(() => {
    function refresh() {
      setSessions(store.history());
      setToday(new Date());
    }
    refresh();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') refresh();
    });
    return () => subscription.remove();
  }, [store]));

  const sessionsByDay = useMemo(() => groupSessionsByDay(sessions), [sessions]);
  const viewedDay = selection ?? today;
  const selectedKey = calendarDayKey(viewedDay);
  const viewedWeek = historyWeek(viewedDay);
  const weekStart = viewedWeek[0]!;
  const weekEnd = viewedWeek[6]!;
  const currentWeek = calendarDayKey(weekStart) === calendarDayKey(dateInWeek(today, 1));
  const entries = viewedWeek.map((date, index) => {
    const key = calendarDayKey(date);
    return { date, key, short: days[index]!.short, sessions: sessionsByDay.get(key) ?? [] };
  });
  const trainedDays = entries.filter(entry => entry.sessions.length);
  const total = trainedDays.reduce((count, entry) => count + entry.sessions.length, 0);

  function moveWeek(direction: -1 | 1) {
    const next = addCalendarDays(viewedDay, direction * 7);
    setSelection(calendarDayKey(dateInWeek(next, 1)) === calendarDayKey(dateInWeek(today, 1)) ? null : next);
  }

  return <Page>
    <View style={s.between}>
      <Heading title="Historial" />
      <IconButton icon="calendar-outline" label="Abrir calendario" onPress={() => setCalendarOpen(true)} />
    </View>
    <View style={s.panel}>
      <View style={s.between}>
        <IconButton icon="chevron-back" label="Semana anterior" onPress={() => moveWeek(-1)} />
        <View style={s.grow}>
          <Text accessibilityRole="header" style={[s.h3, s.center]}>{currentWeek ? 'Esta semana' : 'Semana seleccionada'}</Text>
          <Text style={[s.small, s.center]}>{weekLabel(weekStart, weekEnd)}</Text>
        </View>
        <IconButton icon="chevron-forward" label="Semana siguiente" onPress={() => moveWeek(1)} />
      </View>
      <View style={styles.week}>
        {entries.map(({ date, key, short, sessions: daySessions }) => {
          const trained = daySessions.length > 0;
          return <View key={key} accessible accessibilityLabel={`${fullDayLabel.format(date)}, ${trained ? 'día activo' : 'sin entrenamientos'}`}
            style={[styles.weekDay, key === selectedKey && styles.selectedDay]}>
            <Text style={s.small}>{short}</Text>
            <Text style={[s.label, trained && s.mint]}>{date.getDate()}</Text>
            <View style={[styles.dot, trained && styles.trainedDot]} />
          </View>;
        })}
      </View>
      <Text accessibilityLiveRegion="polite" style={[s.small, s.mint, s.center]}>{trainingSummary(total, trainedDays.length)}</Text>
      {!currentWeek && <Pressable accessibilityRole="button" onPress={() => setSelection(null)}
        style={({ pressed }) => [styles.reset, pressed && s.pressed]}>
        <Text style={[s.small, s.mint]}>Volver a esta semana</Text>
      </Pressable>}
    </View>
    {!total && <Empty icon="calendar-outline" title="Sin entrenamientos esta semana"
      body="Aquí aparecerán tus entrenamientos finalizados." />}
    {trainedDays.slice().reverse().map(({ date, key, sessions: daySessions }) => <View key={key} style={s.stack}>
      <Text accessibilityRole="header" style={[s.h3, key === selectedKey && s.mint]}>{historyDayLabel.format(date)}</Text>
      {daySessions.map(session => <SessionCard key={session.id} session={session} showDate={false} showTime={false} />)}
    </View>)}
    {calendarOpen && <HistoryCalendar selected={viewedDay} today={today} sessionsByDay={sessionsByDay}
      onClose={() => setCalendarOpen(false)} onSelect={date => {
        setSelection(date);
        setCalendarOpen(false);
      }} />}
  </Page>;
}

const styles = StyleSheet.create({
  week: { flexDirection: 'row', gap: 3 },
  weekDay: { flex: 1, minWidth: 0, paddingVertical: 6, alignItems: 'center', gap: 3,
    borderRadius: 8, borderWidth: 1, borderColor: 'transparent' },
  selectedDay: { borderColor: colors.mint, backgroundColor: colors.mintDeep },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.border },
  trainedDot: { backgroundColor: colors.mint },
  reset: { alignSelf: 'center', justifyContent: 'center', minHeight: 44, paddingHorizontal: 10 },
});
