import { useState } from 'react';
import { Keyboard, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useStore } from '../../src/database';
import { CatalogPicker } from '../../src/exercises';
import { dayName, days, integer, maxSets, weekday } from '../../src/model';
import type { Day, Exercise, Planned, Routine, Weekday } from '../../src/model';
import { WeekdayPicker } from '../../src/routine-ui';
import { Button, Chip, Empty, errorMessage, ErrorText, Field, Heading, IconButton, Page, s } from '../../src/ui';

type PlanDraft = Omit<Planned, 'sets' | 'reps'> & { sets: string; reps: string };
type Lists = Partial<Record<Day, PlanDraft[]>>;

function RoutineEditor({ original, initialDay, startAsWeeklyPlan }: {
  original?: Routine; initialDay?: Weekday; startAsWeeklyPlan: boolean;
}) {
  const store = useStore();
  const suggestedName = initialDay && !startAsWeeklyPlan ? `Rutina del ${dayName(initialDay).toLowerCase()}` : '';
  const [name, setName] = useState(original?.name ?? suggestedName);
  const [weekly, setWeekly] = useState(original ? original.weekly === 1 : startAsWeeklyPlan || !!initialDay);
  const [day, setDay] = useState<Weekday>(() => initialDay ?? days.find(item => original?.lists[item.id]?.length)?.id ?? weekday(new Date()));
  const [lists, setLists] = useState<Lists>(() => {
    const draft: Lists = {};
    for (const key of [0, ...days.map(item => item.id)] as Day[]) {
      const list = original?.lists[key];
      if (list) draft[key] = list.map(item => ({ ...item, sets: String(item.sets), reps: String(item.reps) }));
    }
    return draft;
  });
  const [picker, setPicker] = useState(false);
  const [error, setError] = useState('');
  const title = original ? 'Editar rutina' : startAsWeeklyPlan && weekly ? 'Nueva rutina semanal' : 'Nueva rutina';
  const bucket = weekly ? day : 0;
  const items = lists[bucket] ?? [];

  function replace(next: PlanDraft[]) {
    setLists(current => ({ ...current, [bucket]: next }));
  }

  function switchMode(next: boolean) {
    if (next === weekly) return;
    const hasWeeklyDraft = days.some(item => lists[item.id] !== undefined);
    if (next && !hasWeeklyDraft && items.length) {
      setLists(current => ({ ...current, [day]: items }));
    }
    if (!next && lists[0] === undefined) {
      const first = days.find(item => lists[item.id]?.length);
      const source = items.length ? items : first ? lists[first.id] : [];
      setLists(current => ({ ...current, 0: source }));
    }
    setWeekly(next);
    setError('');
  }

  function add(exercises: Exercise[]) {
    replace([...items, ...exercises.map(exercise => ({
      exerciseId: exercise.id, name: exercise.name, muscle: exercise.muscle, sets: '3', reps: '10',
    }))]);
    setPicker(false);
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[target], next[index]] = [next[index], next[target]];
    replace(next);
  }

  function save() {
    const finalLists: Routine['lists'] = {};
    const keys: readonly Day[] = weekly ? days.map(item => item.id) : [0];
    for (const key of keys) {
      const planned: Planned[] = [];
      for (const item of lists[key] ?? []) {
        const sets = integer(item.sets);
        const reps = integer(item.reps);
        if (!sets || sets > maxSets || !reps) {
          setError(`Revisa ${item.name} (${dayName(key)}). Escribe entre 1 y ${maxSets} series y al menos 1 repetición.`);
          return;
        }
        planned.push({ ...item, sets, reps });
      }
      finalLists[key] = planned;
    }
    try {
      store.saveRoutine({ name, weekly: weekly ? 1 : 0, lists: finalLists }, original?.id);
      Keyboard.dismiss();
      if (router.canGoBack()) router.back();
      else router.replace('/plan');
    } catch (failure) {
      setError(errorMessage(failure));
    }
  }

  return <Page>
    <Stack.Screen options={{ title }} />
    <Heading title={title} />
    <Field label="Nombre de la rutina" value={name} onChangeText={setName} placeholder="Ej. Fuerza semanal" maxLength={80} />
    <View style={s.stack}>
      <Text style={s.label}>Organización</Text>
      <View style={s.wrap}>
        <Chip label="Sin asignar días" selected={!weekly} onPress={() => switchMode(false)} />
        <Chip label="Por días" selected={weekly} onPress={() => switchMode(true)} />
      </View>
      {weekly && <WeekdayPicker selected={day} onChange={setDay} />}
    </View>
    <Text accessibilityRole="header" style={s.h2}>{weekly ? dayName(day) : 'Ejercicios de la rutina'}</Text>
    {!items.length && <Empty icon="barbell-outline" title="Lista vacía" />}
    {items.map((item, index) => <View key={item.exerciseId} style={s.panel}>
      <View style={s.between}>
        <View style={s.grow}>
          <Text style={s.h3}>{item.name}</Text>
          <Text style={s.small}>{item.muscle}</Text>
        </View>
        <IconButton label={`Quitar ${item.name}`} icon="trash-outline" onPress={() => replace(items.filter((_, indexOfItem) => indexOfItem !== index))} />
      </View>
      <View style={s.row}>
        <Field style={s.grow} label="Series" accessibilityLabel={`Series de ${item.name}`} inputMode="numeric" maxLength={3}
          value={item.sets} onChangeText={sets => replace(items.map((entry, i) => i === index ? { ...entry, sets } : entry))} />
        <Field style={s.grow} label="Repeticiones" accessibilityLabel={`Repeticiones de ${item.name}`} inputMode="numeric" maxLength={6}
          value={item.reps} onChangeText={reps => replace(items.map((entry, i) => i === index ? { ...entry, reps } : entry))} />
      </View>
      {items.length > 1 && <View style={s.row}>
        <IconButton label={`Subir ${item.name}`} icon="arrow-up" disabled={index === 0} onPress={() => move(index, -1)} />
        <IconButton label={`Bajar ${item.name}`} icon="arrow-down" disabled={index === items.length - 1} onPress={() => move(index, 1)} />
      </View>}
    </View>)}
    <Button label="Agregar ejercicios" icon="add" secondary onPress={() => { Keyboard.dismiss(); setPicker(true); }} />
    <ErrorText message={error} />
    <Button label="Guardar rutina" icon="checkmark" onPress={save} />
    {picker && <CatalogPicker exercises={store.exercises()} existing={items.map(item => item.exerciseId)}
      onAdd={add} onClose={() => setPicker(false)} />}
  </Page>;
}

export default function RoutineScreen() {
  const { id, day, mode } = useLocalSearchParams<{ id: string; day?: string; mode?: string }>();
  const initialDay = days.find(item => String(item.id) === day)?.id;
  const store = useStore();
  const original = id === 'new' ? undefined : store.routine(Number(id));
  if (original === null) return <Page><Empty icon="clipboard-outline" title="Rutina no disponible" /></Page>;
  return <RoutineEditor key={`${id}/${day ?? ''}/${mode ?? ''}`} original={original}
    initialDay={initialDay} startAsWeeklyPlan={mode === 'weekly'} />;
}
