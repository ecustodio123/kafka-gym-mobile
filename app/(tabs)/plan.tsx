import { useCallback, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, Tabs, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../../src/database';
import { days, weekday } from '../../src/model';
import type { Routine, SessionSummary } from '../../src/model';
import { DeleteRoutineButton, WeekdayPicker } from '../../src/routine-ui';
import { Button, Empty, errorMessage, ErrorText, Heading, Icon, IconButton, Page, s } from '../../src/ui';
import { WeeklyPlanCard } from '../../src/weekly-plan-card';

export default function PlanScreen() {
  const store = useStore();
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [day, setDay] = useState(() => weekday(new Date()));
  const [menuId, setMenuId] = useState<number | null>(null);
  const [active, setActive] = useState<SessionSummary | null>(null);
  const [error, setError] = useState('');
  const opening = useRef(false);

  const reloadRoutines = useCallback(() => { setRoutines(store.routines()); }, [store]);
  useFocusEffect(useCallback(() => {
    opening.current = false;
    reloadRoutines();
    setActive(store.active());
    setError('');
    setMenuId(null);
  }, [reloadRoutines, store]));

  const planned = routines.filter(routine => routine.weekly);
  const free = routines.filter(routine => !routine.weekly);
  const scheduledDays = new Set(days.filter(item => planned.some(routine => routine.lists[item.id]?.length)).map(item => item.id));

  function train(routineId?: number) {
    if (opening.current) return;
    opening.current = true;
    try {
      if (routineId !== undefined) store.start(routineId, day);
      router.navigate('/workout');
    } catch (failure) {
      opening.current = false;
      setError(errorMessage(failure));
    }
  }

  return <SafeAreaView edges={['left', 'right']} style={s.page}>
    <Tabs.Screen options={{ headerTransparent: false }} />
    <Page>
      <View style={styles.title}><Heading title="Mi rutina" /></View>

      {active && <View style={s.panel}>
        <View style={s.heading}>
          <Text style={s.small}>Sesión en curso</Text>
          <Text style={s.h3}>{active.routine}</Text>
        </View>
        <Button label="Retomar entrenamiento" icon="play" secondary onPress={() => train()} />
      </View>}
      <ErrorText message={error} />
      <View style={styles.plans}>
        <View style={s.between}>
          <Text accessibilityRole="header" style={[s.h2, s.grow]}>Planes semanales</Text>
          <Pressable accessibilityRole="button"
            onPress={() => router.push({ pathname: '/routine/[id]', params: { id: 'new', day: String(day), mode: 'weekly' } })}
            style={({ pressed }) => [s.row, s.secondary, styles.newPlan, pressed && s.pressed]}>
            <Icon name="add" size={17} />
            <Text style={[s.small, s.mint, styles.actionText]}>Nuevo plan</Text>
          </Pressable>
        </View>
        <WeekdayPicker selected={day} scheduledDays={scheduledDays} onChange={next => {
          setMenuId(null);
          setDay(next);
        }} />
        {!planned.length && <Empty icon="calendar-outline" title="Aún no tienes planes semanales"
          body="Toca Nuevo plan para organizar tus ejercicios por día." />}
        {planned.map(routine => <WeeklyPlanCard key={`${routine.id}-${day}`} routine={routine} day={day}
          disabled={!!active} menuOpen={menuId === routine.id}
          onToggleMenu={() => setMenuId(current => current === routine.id ? null : routine.id)}
          onStart={() => train(routine.id)} onDeleted={reloadRoutines}
          onEdit={() => router.push({ pathname: '/routine/[id]', params: { id: String(routine.id), day: String(day) } })} />)}
      </View>

      <Button label="Ver catálogo de ejercicios" icon="barbell-outline" secondary onPress={() => router.push('/exercises')} />
      <Text accessibilityRole="header" style={s.h2}>Rutinas libres</Text>
      {free.map(routine => <View key={routine.id} style={[s.panel, s.between]}>
        <View style={s.grow}>
          <Text style={s.h3}>{routine.name}</Text>
          <Text style={s.small}>{routine.lists[0]?.map(item => item.name).join(', ') || 'Por planificar'}</Text>
        </View>
        <View style={s.row}>
          <IconButton icon="create-outline" label={`Editar ${routine.name}`} onPress={() => router.push(`/routine/${routine.id}`)} />
          <DeleteRoutineButton routine={routine} onDeleted={reloadRoutines} />
        </View>
      </View>)}
      <Button label="Crear rutina sin días" icon="add" secondary onPress={() => router.push('/routine/new')} />
    </Page>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  title: { paddingTop: 6 },
  plans: { gap: 12 },
  newPlan: { minHeight: 44, maxWidth: '45%', paddingHorizontal: 10, paddingVertical: 6, gap: 4, borderRadius: 11 },
  actionText: { flexShrink: 1 },
});
