import { Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useStore } from '../../src/database';
import { completed, dateText, dayName, numericText } from '../../src/model';
import { Empty, Heading, Page, s } from '../../src/ui';

export default function HistoryDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const store = useStore();
  const session = store.session(Number(id));
  if (!session?.finished) return <Page><Empty title="Sesión no disponible" icon="calendar-outline" /></Page>;

  return <Page>
    <Heading title={session.routine} subtitle={`${dateText(session.started)} / ${dateText(session.started, true)}`} />
    <Text style={[s.text, s.mint]}>{dayName(session.day)}</Text>
    {session.items.map(exercise => <View key={exercise.id} style={s.panel}>
      <Text accessibilityRole="header" style={s.h2}>{exercise.name}</Text>
      <Text style={s.muted}>{exercise.muscle} / Meta {exercise.goalSets} × {exercise.goalReps}</Text>
      {exercise.sets.map(set => <View key={set.number} style={[s.stack, s.rule]}>
        <View style={s.between}>
          <Text style={s.h3}>Serie {set.number}</Text>
          {!completed(set) && <Text style={s.small}>Pendiente</Text>}
        </View>
        <Text style={s.text}>{set.reps === null ? 'Reps pendientes' : `${set.reps} reps`} / {
          set.noLoad ? 'Sin carga externa' : set.weight === null ? 'Carga pendiente' : `${numericText(set.weight)} kg`
        }</Text>
      </View>)}
    </View>)}
  </Page>;
}
