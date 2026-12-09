import { useCallback, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../src/database';
import { muscleIcons } from '../src/exercise-icons';
import { completed, dateText, dayName } from '../src/model';
import type { Session, SessionExercise } from '../src/model';
import { Button, colors, Empty, errorMessage, ErrorText, Heading, Icon, Page, s } from '../src/ui';

function ExerciseCard({ exercise, onPress }: { exercise: SessionExercise; onPress: () => void }) {
  const count = exercise.sets.filter(completed).length;
  const done = count === exercise.sets.length;
  const progress = `${count} de ${exercise.sets.length} series registradas`;

  return <Pressable accessibilityRole="button" accessibilityLabel={`${exercise.name}, ${progress}`} onPress={onPress}
    style={({ pressed }) => [s.panel, styles.card, done && styles.complete, pressed && s.pressed]}>
    <View style={s.between}>
      <Icon name={muscleIcons[exercise.muscle]} size={22} />
      <Icon name={done ? 'checkmark-circle' : 'chevron-forward'} color={done ? colors.mint : colors.muted} size={16} />
    </View>
    <Text style={s.h3}>{exercise.name}</Text>
    <Text style={[s.small, done && s.mint]}>{count} / {exercise.sets.length} series</Text>
  </Pressable>;
}

function Workout({ session }: { session: Session }) {
  const store = useStore();
  const [error, setError] = useState('');
  const finishing = useRef(false);
  const allSets = session.items.flatMap(item => item.sets);
  const count = allSets.filter(completed).length;
  const pending = allSets.length - count;

  function finish() {
    if (finishing.current) return;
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

  return <SafeAreaView edges={['bottom']} style={s.page}>
    <Page footer={<View style={s.stack}>
      <ErrorText message={error} />
      <Button icon="checkmark-circle-outline" label="Finalizar entrenamiento" onPress={finish} />
    </View>}>
      <Heading title={session.routine} subtitle={`${dayName(session.day)} / ${dateText(session.started)}`} />
      <View style={[s.panel, styles.progressPanel]}>
        <View style={s.between}>
          <Text style={s.label}>Series registradas</Text>
          <Text style={styles.progressNumber}>{count} / {allSets.length}</Text>
        </View>
        <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: allSets.length, now: count }} style={styles.track}>
          <View style={[styles.fill, { width: `${100 * count / allSets.length}%` }]} />
        </View>
      </View>
      <Text accessibilityRole="header" style={s.h2}>Ejercicios</Text>
      <View style={styles.grid}>
        {session.items.map(exercise => <ExerciseCard key={exercise.id} exercise={exercise} onPress={() => router.navigate({
          pathname: '/workout/exercise/[id]', params: { id: String(exercise.id), sessionId: String(session.id) },
        })} />)}
      </View>
    </Page>
  </SafeAreaView>;
}

export default function WorkoutScreen() {
  const store = useStore();
  const [session, setSession] = useState<Session | null>(null);
  useFocusEffect(useCallback(() => {
    const active = store.active();
    setSession(active ? store.session(active.id) : null);
  }, [store]));

  if (!session) return <Page>
    <Empty icon="pulse-outline" title="No hay un entrenamiento activo" />
    <Button label="Volver a rutinas" onPress={() => router.dismissTo('/')} />
  </Page>;

  return <Workout key={session.id} session={session} />;
}

const styles = StyleSheet.create({
  progressPanel: { backgroundColor: colors.mintDeep },
  progressNumber: { color: colors.mint, fontSize: 22, fontWeight: '800', fontVariant: ['tabular-nums'] },
  track: { backgroundColor: colors.bg, borderRadius: 4, height: 6, overflow: 'hidden' },
  fill: { backgroundColor: colors.mint, height: '100%' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  card: { width: '49%', gap: 8, padding: 12, minHeight: 104 },
  complete: { borderColor: colors.mint, backgroundColor: colors.mintDeep },
});
