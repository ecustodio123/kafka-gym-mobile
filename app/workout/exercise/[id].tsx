import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  AccessibilityInfo, Alert, Animated, Easing, Keyboard, Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View,
} from 'react-native';
import type { ScrollView } from 'react-native';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { usePreventRemove } from 'expo-router/react-navigation';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../../../src/database';
import { completed, decimal, integer, numericText } from '../../../src/model';
import type { WorkoutExercise, WorkoutSet } from '../../../src/model';
import { Button, colors, Empty, ErrorText, Heading, Icon, Page, s } from '../../../src/ui';
import { suggestedLoad } from '../../../src/workout-sets';

const noLoadHint = 'Marca esta opción si solo usas tu peso corporal, por ejemplo en las flexiones';

type Draft = {
  reps: string;
  weight: string;
  noLoad: 0 | 1;
  loadCleared: 0 | 1;
};

function SeriesSheet({ set, exercise, total, suggestion, onSave, onIssue }: {
  set: WorkoutSet;
  exercise: string;
  total: number;
  suggestion: ReturnType<typeof suggestedLoad>;
  onSave: (value: WorkoutSet) => void;
  onIssue: (hasIssue: boolean) => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const inline = width >= 360 && fontScale <= 1.25;
  const [draft, setDraft] = useState<Draft>(() => ({
    reps: numericText(set.reps),
    weight: numericText(set.weight ?? suggestion?.weight ?? null),
    noLoad: suggestion?.noLoad ?? set.noLoad,
    loadCleared: set.loadCleared,
  }));
  const [writeError, setWriteError] = useState(false);
  const registered = completed(set);

  function save(next: Draft) {
    setDraft(next);
    try {
      onSave({
        number: set.number,
        reps: integer(next.reps) ?? null,
        weight: next.noLoad ? null : decimal(next.weight) ?? null,
        noLoad: next.noLoad,
        loadCleared: next.loadCleared,
      });
      setWriteError(false);
      onIssue(false);
    } catch {
      setWriteError(true);
      onIssue(true);
    }
  }

  function changeWeight(value: string) {
    if (!/^\d*(?:[.,]\d*)?$/.test(value)) return;
    const weight = /^[.,]/.test(value) ? `0${value}` : value;
    save({ ...draft, weight, noLoad: 0, loadCleared: weight ? 0 : 1 });
  }

  return <View style={[s.panel, styles.sheet]}>
    <View style={s.between}>
      <Text accessibilityRole="header" style={[s.h2, s.grow]}>Serie {set.number} de {total}</Text>
      <View style={[styles.status, registered && styles.statusComplete]}>
        <Text style={[s.small, registered && s.mint]}>{registered ? 'Registrada' : 'Pendiente'}</Text>
      </View>
    </View>

    <View style={[styles.inputs, inline && styles.inline]}>
      <View style={[s.field, inline && s.grow]}>
        <Text style={s.label}>Repeticiones</Text>
        <TextInput accessibilityLabel={`Repeticiones, ${exercise}, serie ${set.number}`} inputMode="numeric"
          keyboardAppearance="dark" selectionColor={colors.mint} maxLength={6} value={draft.reps}
          placeholder="—" placeholderTextColor={colors.quiet} style={styles.value}
          onChangeText={reps => { if (/^\d*$/.test(reps)) save({ ...draft, reps }); }} />
      </View>
      <View style={[s.field, inline && s.grow]}>
        <Text style={s.label}>Peso añadido (kg)</Text>
        <TextInput accessibilityLabel={`Peso añadido en kg, ${exercise}, serie ${set.number}`}
          accessibilityHint="Por ejemplo, el peso que usas con mancuernas, barra o máquina." inputMode="decimal"
          keyboardAppearance="dark" selectionColor={colors.mint} maxLength={10} value={draft.weight} editable={!draft.noLoad}
          placeholder="—" placeholderTextColor={colors.quiet} style={[styles.value, !!draft.noLoad && s.disabled]}
          onChangeText={changeWeight} />
      </View>
    </View>

    {suggestion && !writeError && <Text style={s.small}>Carga sugerida de una serie anterior.</Text>}
    <Pressable accessibilityRole="checkbox" accessibilityLabel={`Sin carga externa, ${exercise}, serie ${set.number}`}
      accessibilityHint={noLoadHint} accessibilityState={{ checked: !!draft.noLoad }}
      style={({ pressed }) => [styles.noLoad, !!draft.noLoad && styles.statusComplete, pressed && s.pressed]}
      onPress={() => {
        Keyboard.dismiss();
        save({ ...draft, weight: '', noLoad: draft.noLoad ? 0 : 1, loadCleared: draft.noLoad ? 1 : 0 });
      }}>
      <Icon name={draft.noLoad ? 'checkbox-outline' : 'square-outline'} size={21} color={draft.noLoad ? colors.mint : colors.muted} />
      <View style={[s.grow, styles.noLoadText]}>
        <Text style={s.text}>Sin carga externa</Text>
        <Text style={s.small}>{noLoadHint}</Text>
      </View>
    </Pressable>

    <ErrorText message={writeError ? 'No se pudo guardar esta serie.' : ''} />
    {writeError && <Button label="Reintentar guardado" icon="refresh" secondary onPress={() => save(draft)} />}
  </View>;
}

function ExerciseEditor({ initial, sessionId }: { initial: WorkoutExercise; sessionId: number }) {
  const store = useStore();
  const navigation = useNavigation();
  const [sets, setSets] = useState(initial.sets);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [writeError, setWriteError] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(true);
  const progress = useRef(new Animated.Value(1)).current;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const current = sets[index];
  const last = index === sets.length - 1;

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then(enabled => { if (mounted) setReduceMotion(enabled); }).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { mounted = false; subscription.remove(); };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      progress.setValue(1);
      return;
    }
    const transition = Animated.timing(progress, {
      toValue: 1,
      duration: 210,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    transition.start();
    return () => transition.stop();
  }, [index, progress, reduceMotion]);

  usePreventRemove(writeError, ({ data }) => {
    Alert.alert('¿Volver a los ejercicios?', 'Los cambios guardados se conservan. Se descartarán los cambios pendientes de esta serie.', [
      { text: 'Revisar', style: 'cancel' },
      { text: 'Descartar y volver', style: 'destructive', onPress: () => navigation.dispatch(data.action) },
    ]);
  });

  function goTo(next: number) {
    if (writeError) return;
    Keyboard.dismiss();
    if (next >= sets.length) {
      router.dismissTo('/workout');
      return;
    }
    if (next < 0 || index === next) return;
    progress.stopAnimation();
    progress.setValue(reduceMotion ? 1 : 0);
    setDirection(next > index ? 1 : -1);
    setIndex(next);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }

  return <SafeAreaView edges={['bottom']} style={s.page}>
    <Page scrollRef={scroll} footer={<View style={styles.navigation}>
      <View style={s.grow}>
        <Button label="Anterior" icon="chevron-back" secondary disabled={index === 0 || writeError} onPress={() => goTo(index - 1)} />
      </View>
      <View style={styles.next}>
        <Button label={last ? 'Volver a ejercicios' : 'Siguiente serie'} icon={last ? 'grid-outline' : 'chevron-forward'}
          disabled={writeError} onPress={() => goTo(index + 1)} />
      </View>
    </View>}>
      <Heading title={initial.name} subtitle={`${initial.muscle} / Meta ${initial.goalSets} × ${initial.goalReps}`} />
      <Animated.View style={{
        opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }),
        transform: [{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [direction * 24, 0] }) }],
      }}>
        <SeriesSheet key={current.number} set={current} exercise={initial.name} total={sets.length}
          suggestion={suggestedLoad(sets, index)} onIssue={setWriteError} onSave={next => {
            if (!store.saveSet(sessionId, initial.id, next, next.loadCleared)) throw new Error('La sesión ya se finalizó.');
            setSets(previous => previous.map(set => set.number === next.number ? next : set));
          }} />
      </Animated.View>
      <Text style={s.small}>Tus cambios se guardan automáticamente.</Text>
    </Page>
  </SafeAreaView>;
}

export default function WorkoutExerciseScreen() {
  const { id, sessionId } = useLocalSearchParams<{ id: string; sessionId?: string }>();
  const store = useStore();
  const activeId = Number(sessionId);
  const exerciseId = Number(id);
  const exercise = Number.isSafeInteger(activeId) && Number.isSafeInteger(exerciseId)
    ? store.workoutExercise(activeId, exerciseId)
    : null;

  if (!exercise?.sets.length) return <Page>
    <Empty icon="barbell-outline" title="Ejercicio no disponible" />
    <Button label="Volver al entrenamiento" onPress={() => router.dismissTo('/workout')} />
  </Page>;

  return <ExerciseEditor key={`${activeId}/${exercise.id}`} initial={exercise} sessionId={activeId} />;
}

const styles = StyleSheet.create({
  sheet: { gap: 18 },
  status: { paddingVertical: 6, paddingHorizontal: 9, borderRadius: 9, backgroundColor: colors.raised },
  statusComplete: { backgroundColor: colors.mintDeep },
  inputs: { gap: 12 },
  inline: { flexDirection: 'row' },
  value: {
    minHeight: 86,
    color: colors.text,
    backgroundColor: colors.bg,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    fontSize: 36,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  noLoad: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 11,
    backgroundColor: colors.raised,
  },
  noLoadText: { gap: 2 },
  navigation: { flexDirection: 'row', gap: 10 },
  next: { flex: 1.4, minWidth: 0 },
});
