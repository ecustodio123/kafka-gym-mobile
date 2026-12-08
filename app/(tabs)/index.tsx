import { useCallback, useRef, useState, type ReactNode } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useStore } from '../../src/database';
import { dateInWeek, dateText, dayName, weekday } from '../../src/model';
import type { Day, Planned, Routine, SessionSummary, Weekday } from '../../src/model';
import { DeleteFreeRoutineButton, SessionCard, WeekdayPicker } from '../../src/routine-ui';
import { Button, colors, errorMessage, ErrorText, Heading, Icon, Page, s } from '../../src/ui';

function TrainingOption({ routine, items, disabled, onStart, action }: {
  routine: Routine; items: Planned[]; disabled: boolean; onStart: () => void; action?: ReactNode;
}) {
  return <View style={s.panel}>
    <View style={s.between}>
      <Text accessibilityRole="header" style={[s.h3, s.grow]}>{routine.name}</Text>
      {action}
    </View>
    <Text style={s.muted}>{items.map(item => item.name).join(', ') || 'Sin ejercicios'}</Text>
    {!!items.length && <Button label={`Entrenar ${routine.name}`} icon="play-outline" secondary disabled={disabled} onPress={onStart} />}
  </View>;
}

export default function RoutinesScreen() {
  const store = useStore();
  const [today, setToday] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState<Weekday | null>(null);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [active, setActive] = useState<SessionSummary | null>(null);
  const [error, setError] = useState('');
  const opening = useRef(false);

  useFocusEffect(useCallback(() => {
    function refresh() {
      opening.current = false;
      setError('');
      setRoutines(store.routines());
      setActive(store.active());
      setToday(new Date());
    }
    refresh();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') refresh();
    });
    const timer = setInterval(() => setToday(current => {
      const now = new Date();
      return now.toDateString() === current.toDateString() ? current : now;
    }), 30_000);
    return () => { subscription.remove(); clearInterval(timer); };
  }, [store]));

  const currentDay = weekday(today);
  const day = selectedDay ?? currentDay;
  const viewedDate = dateInWeek(today, day);
  const isToday = day === currentDay;
  const dayLabel = dayName(day).toLowerCase();
  const sessions = store.historyOn(viewedDate);
  const planned = routines.filter(routine => routine.weekly && routine.lists[day]?.length);
  const free = routines.filter(routine => !routine.weekly);

  function train(routineId?: number, listDay: Day = 0) {
    if (opening.current) return;
    opening.current = true;
    try {
      if (routineId !== undefined) store.start(routineId, listDay);
      router.navigate('/workout');
    } catch (failure) {
      opening.current = false;
      setError(errorMessage(failure));
    }
  }

  return <Page>
    <Heading title="Rutinas" />
    <View style={[s.panel, styles.hero]}>
      <View style={s.between}>
        <View style={s.grow}>
          <Text accessibilityRole="header" style={s.h2}>Hoy, {dayName(currentDay).toLowerCase()}</Text>
          <Text style={s.muted}>{dateText(today.toISOString())}</Text>
        </View>
        <Icon name="calendar-outline" size={32} />
      </View>
      <WeekdayPicker selected={day} today={currentDay} onChange={next => setSelectedDay(next === currentDay ? null : next)} />
    </View>

    {active && <View style={s.panel}>
      <View style={s.stack}>
        <Text style={[s.small, s.mint]}>Sesión en curso</Text>
        <Text style={s.h3}>{active.routine}</Text>
      </View>
      <Button label="Retomar entrenamiento" icon="play" onPress={() => train()} />
    </View>}
    <ErrorText message={error} />

    <View style={s.heading}>
      <Text accessibilityRole="header" style={s.h2}>{isToday ? 'Entrenamientos de hoy' : `Entrenamientos del ${dayLabel}`}</Text>
      {!isToday && <Text style={s.small}>{dateText(viewedDate.toISOString())}</Text>}
      {!sessions.length && <Text style={s.muted}>Todavía no hay sesiones finalizadas para este día.</Text>}
    </View>
    {sessions.map(session => <SessionCard key={session.id} session={session} showDate={false} />)}

    <Text accessibilityRole="header" style={s.h2}>Rutinas para el {dayLabel}</Text>
    {!planned.length && <View style={s.panel}>
      <Text style={s.muted}>Aún no tienes ejercicios programados para el {dayLabel}.</Text>
      <Button label={`Crear rutina del ${dayLabel}`} icon="add"
        onPress={() => router.push({ pathname: '/routine/[id]', params: { id: 'new', day: String(day) } })} />
    </View>}
    {planned.map(routine => <TrainingOption key={routine.id} routine={routine} items={routine.lists[day]!}
      disabled={!!active} onStart={() => train(routine.id, day)} />)}

    {!!free.length && <>
      <Text accessibilityRole="header" style={s.h2}>Rutinas libres</Text>
      {free.map(routine => <TrainingOption key={routine.id} routine={routine} items={routine.lists[0] ?? []}
        disabled={!!active} onStart={() => train(routine.id)}
        action={<DeleteFreeRoutineButton routine={routine} onDeleted={() => setRoutines(store.routines())} />} />)}
    </>}
  </Page>;
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.mintDeep },
});
