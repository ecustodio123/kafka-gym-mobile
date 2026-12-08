import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useStore } from '../../src/database';
import { dayName, days, weekday } from '../../src/model';
import type { Routine } from '../../src/model';
import { DeleteFreeRoutineButton, WeekdayPicker } from '../../src/routine-ui';
import { Button, Empty, Heading, IconButton, Page, s } from '../../src/ui';

export default function PlanScreen() {
  const store = useStore();
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [day, setDay] = useState(() => weekday(new Date()));

  useFocusEffect(useCallback(() => { setRoutines(store.routines()); }, [store]));

  const dayLabel = dayName(day).toLowerCase();
  const planned = routines.filter(routine => routine.weekly);
  const free = routines.filter(routine => !routine.weekly);

  return <Page>
    <Heading title="Mi rutina" subtitle="Elige un día y arma tu lista de ejercicios." />
    <WeekdayPicker selected={day} onChange={setDay} />
    <Button label={`Crear rutina del ${dayLabel}`} icon="add"
      onPress={() => router.push({ pathname: '/routine/[id]', params: { id: 'new', day: String(day) } })} />
    <Button label="Ver catálogo de ejercicios" icon="barbell-outline" secondary onPress={() => router.push('/exercises')} />

    <Text accessibilityRole="header" style={s.h2}>Planes semanales</Text>
    {!planned.length && <Empty icon="calendar-outline" title="Aún no tienes planes semanales" />}
    {planned.map(routine => {
      const exercises = routine.lists[day] ?? [];
      const scheduledDays = days.filter(item => routine.lists[item.id]?.length).map(item => item.label);
      return <View key={routine.id} style={s.panel}>
        <View style={s.between}>
          <View style={s.grow}>
            <Text style={s.h3}>{routine.name}</Text>
            <Text style={s.small}>{scheduledDays.join(', ') || 'Por planificar'}</Text>
          </View>
          <IconButton icon="create-outline" label={`Editar ${routine.name} para el ${dayLabel}`}
            onPress={() => router.push({ pathname: '/routine/[id]', params: { id: String(routine.id), day: String(day) } })} />
        </View>
        <Text style={s.muted}>{exercises.length ? exercises.map(item => item.name).join(', ') : `Sin ejercicios para el ${dayLabel}.`}</Text>
      </View>;
    })}

    <Text accessibilityRole="header" style={s.h2}>Rutinas libres</Text>
    {free.map(routine => <View key={routine.id} style={[s.panel, s.between]}>
      <View style={s.grow}>
        <Text style={s.h3}>{routine.name}</Text>
        <Text style={s.small}>{routine.lists[0]?.map(item => item.name).join(', ') || 'Por planificar'}</Text>
      </View>
      <View style={s.row}>
        <IconButton icon="create-outline" label={`Editar ${routine.name}`} onPress={() => router.push(`/routine/${routine.id}`)} />
        <DeleteFreeRoutineButton routine={routine} onDeleted={() => setRoutines(store.routines())} />
      </View>
    </View>)}
    <Button label="Crear rutina sin días" icon="add" secondary onPress={() => router.push('/routine/new')} />
  </Page>;
}
