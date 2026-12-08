import { useRef, useState } from 'react';
import { Alert, Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../src/database';
import { completed, dateText, dayName, decimal, integer, numericText } from '../src/model';
import type { Session, SetEntry } from '../src/model';
import { Button, colors, Empty, errorMessage, ErrorText, Field, Heading, Icon, Page, s } from '../src/ui';

function SetEditor({ set, exercise, onSave, onError }: {
  set: SetEntry; exercise: string; onSave: (value: SetEntry) => void; onError: (invalid: boolean) => void;
}) {
  const [reps, setReps] = useState(numericText(set.reps));
  const [weight, setWeight] = useState(numericText(set.weight));
  const [unloaded, setUnloaded] = useState(set.noLoad);
  const [invalid, setInvalid] = useState('');
  const [writeError, setWriteError] = useState(false);
  const persisted = useRef(set);

  function change(nextReps: string, nextWeight: string, noLoad: 0 | 1) {
    setReps(nextReps);
    setWeight(nextWeight);
    setUnloaded(noLoad);
    const parsedReps = integer(nextReps);
    const parsedWeight = noLoad ? null : decimal(nextWeight);
    const hasInvalid = parsedReps === undefined || parsedWeight === undefined;
    setInvalid(hasInvalid ? 'Usa repeticiones enteras y una carga de 0 kg o más.' : '');
    const next = {
      ...persisted.current,
      reps: parsedReps === undefined ? persisted.current.reps : parsedReps,
      weight: parsedWeight === undefined ? persisted.current.weight : parsedWeight,
      noLoad,
    };
    try {
      onSave(next);
      persisted.current = next;
      setWriteError(false);
      onError(hasInvalid);
    } catch {
      setWriteError(true);
      onError(true);
    }
  }

  return <View style={[s.stack, s.rule]}>
    <View style={s.between}>
      <Text style={s.h3}>Serie {set.number}</Text>
      <Text style={[s.small, completed(set) && s.mint]}>{completed(set) ? 'Registrada' : 'Pendiente'}</Text>
    </View>
    <View style={s.row}>
      <Field label="Reps" accessibilityLabel={`Repeticiones, ${exercise}, serie ${set.number}`}
        style={s.grow} inputMode="numeric" placeholder="—" maxLength={6} value={reps}
        invalid={integer(reps) === undefined} onChangeText={value => change(value, weight, unloaded)} />
      <Field label="Carga (kg)" accessibilityLabel={`Carga en kg, ${exercise}, serie ${set.number}`}
        style={s.grow} inputMode="decimal" placeholder="—" maxLength={10} value={weight} editable={!unloaded}
        invalid={decimal(weight) === undefined} onChangeText={value => change(reps, value, 0)} />
    </View>
    <Pressable accessibilityRole="checkbox" accessibilityLabel={`Sin carga externa, ${exercise}, serie ${set.number}`}
      accessibilityState={{ checked: !!unloaded }}
      style={({ pressed }) => [s.row, styles.noLoad, pressed && s.pressed]}
      onPress={() => change(reps, '', unloaded ? 0 : 1)}>
      <Icon name={unloaded ? 'checkbox-outline' : 'square-outline'} size={20} color={unloaded ? colors.mint : colors.muted} />
      <Text style={unloaded ? [s.small, s.mint] : s.small}>Sin carga externa</Text>
    </Pressable>
    <ErrorText message={invalid} />
    {writeError && <Button label="Reintentar guardado" icon="refresh" secondary onPress={() => change(reps, weight, unloaded)} />}
  </View>;
}

function Workout({ initial }: { initial: Session }) {
  const store = useStore();
  const [session, setSession] = useState(initial);
  const [error, setError] = useState('');
  const errors = useRef(new Set<string>());
  const finishing = useRef(false);
  const allSets = session.items.flatMap(item => item.sets);
  const count = allSets.filter(completed).length;
  const pending = allSets.length - count;

  function finish() {
    if (finishing.current) return;
    if (errors.current.size) {
      setError('Revisa los campos marcados antes de finalizar.');
      return;
    }
    Keyboard.dismiss();
    finishing.current = true;
    const persist = () => {
      try {
        store.finish(session.id);
        router.dismissTo(`/history/${session.id}`);
      } catch (failure) {
        setError(errorMessage(failure));
        finishing.current = false;
      }
    };
    if (!pending) {
      persist();
      return;
    }
    Alert.alert('¿Finalizar entrenamiento?', pending === 1 ? 'Queda 1 serie pendiente.' : `Quedan ${pending} series pendientes.`, [
      { text: 'Seguir entrenando', style: 'cancel', onPress: () => { finishing.current = false; } },
      { text: 'Finalizar', onPress: persist },
    ]);
  }

  return <Page>
    <Heading title={session.routine} subtitle={`${dayName(session.day)} / ${dateText(session.started)}`} />
    <View style={[s.panel, styles.progressPanel]}>
      <View style={s.between}>
        <Text style={s.label}>Series registradas</Text>
        <Text style={styles.progressNumber}>{count} / {allSets.length}</Text>
      </View>
      <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: allSets.length, now: count }} style={styles.track}>
        <View style={[styles.fill, { width: `${100 * count / allSets.length}%` }]} />
      </View>
      <Text style={s.small}>El registro se guarda automáticamente.</Text>
    </View>
    {session.items.map(exercise => <View style={s.panel} key={exercise.id}>
      <Text accessibilityRole="header" style={s.h2}>{exercise.name}</Text>
      <Text style={s.muted}>{exercise.muscle} / Meta {exercise.goalSets} × {exercise.goalReps}</Text>
      {exercise.sets.map(set => {
        const key = `${exercise.id}-${set.number}`;
        return <SetEditor key={key} set={set} exercise={exercise.name} onSave={next => {
          if (!store.saveSet(session.id, exercise.id, next)) throw new Error('La sesión ya se finalizó.');
          setSession(current => ({ ...current, items: current.items.map(item => item.id !== exercise.id ? item : ({
            ...item, sets: item.sets.map(previous => previous.number === next.number ? next : previous),
          })) }));
        }} onError={invalid => {
          if (invalid) errors.current.add(key);
          else errors.current.delete(key);
          if (!errors.current.size) setError('');
        }} />;
      })}
    </View>)}
    <ErrorText message={error} />
    <Button icon="checkmark-circle-outline" label="Finalizar entrenamiento" onPress={finish} />
  </Page>;
}

export default function WorkoutScreen() {
  const store = useStore();
  const [session] = useState(() => {
    const active = store.active();
    return active ? store.session(active.id) : null;
  });
  if (!session) return <Page><Empty icon="pulse-outline" title="No hay un entrenamiento activo" />
    <Button label="Volver a rutinas" onPress={() => router.dismissTo('/')} /></Page>;
  return <Workout initial={session} />;
}

const styles = StyleSheet.create({
  progressPanel: { backgroundColor: colors.mintDeep },
  progressNumber: { color: colors.mint, fontSize: 26, fontWeight: '800', fontVariant: ['tabular-nums'] },
  track: { backgroundColor: colors.bg, borderRadius: 4, height: 7, overflow: 'hidden' },
  fill: { backgroundColor: colors.mint, height: '100%' },
  noLoad: { minHeight: 44, alignSelf: 'flex-start' },
});
