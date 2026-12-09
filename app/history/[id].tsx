import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { useStore } from '../../src/database';
import { muscleIcons } from '../../src/exercise-icons';
import { completed, dateText, dayName, numericText } from '../../src/model';
import type { SessionExercise } from '../../src/model';
import { colors, Empty, Heading, Icon, IconButton, Page, s } from '../../src/ui';
import type { IconName } from '../../src/ui';

const ringSize = 96;
const center = ringSize / 2;
const radius = 40;

function ringPoint(angle: number) {
  const radians = angle * Math.PI / 180;
  return [center + radius * Math.cos(radians), center + radius * Math.sin(radians)];
}

function SetRing({ series, icon }: { series: boolean[]; icon: IconName }) {
  const angle = 360 / series.length;
  const gap = Math.min(10, angle * 0.24);

  return <View style={styles.ring} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <Svg width={ringSize} height={ringSize} accessible={false}>
      {series.length === 1
        ? <Circle cx={center} cy={center} r={radius} stroke={series[0] ? colors.mint : colors.danger} strokeWidth={8} fill="none" />
        : series.map((finished, index) => {
          const start = -90 + index * angle;
          const [x1, y1] = ringPoint(start + gap / 2);
          const [x2, y2] = ringPoint(start + angle - gap / 2);
          return <Path key={index} d={`M ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2}`}
            stroke={finished ? colors.mint : colors.danger} strokeWidth={8} fill="none" />;
        })}
    </Svg>
    <View style={styles.ringIcon}>
      <Icon name={icon} size={30} color={colors.text} />
    </View>
  </View>;
}

function ExerciseCard({ exercise, onPress }: { exercise: SessionExercise; onPress: () => void }) {
  const completedNumbers = new Set(exercise.sets.filter(completed).map(set => set.number));
  const series = Array.from({ length: exercise.goalSets }, (_, index) => completedNumbers.has(index + 1));
  const done = series.filter(Boolean).length;
  const progress = `${done} de ${series.length} ${series.length === 1 ? 'serie completada' : 'series completas'}`;
  return <Pressable accessibilityRole="button"
    accessibilityLabel={`${exercise.name}, ${progress}`}
    accessibilityHint="Abre las repeticiones y la carga de cada serie" onPress={onPress}
    style={({ pressed }) => [s.panel, styles.card, pressed && s.pressed]}>
    <View style={styles.cardTop}>
      <SetRing series={series} icon={muscleIcons[exercise.muscle]} />
      <View style={styles.chevron}><Icon name="chevron-forward" size={16} color={colors.muted} /></View>
    </View>
    <Text numberOfLines={3} style={[s.h3, s.center]}>{exercise.name}</Text>
    <Text style={[s.small, s.center]}>Meta {exercise.goalSets} × {exercise.goalReps}</Text>
  </Pressable>;
}

function ExerciseDetails({ exercise, onClose }: { exercise: SessionExercise; onClose: () => void }) {
  return <Modal animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
    <SafeAreaView style={s.page} accessibilityViewIsModal>
      <Page>
        <View style={styles.detailHeader}>
          <IconButton label="Cerrar detalle" icon="close" onPress={onClose} />
          <View style={s.grow}>
            <Heading title={exercise.name} subtitle={`${exercise.muscle} · Meta ${exercise.goalSets} × ${exercise.goalReps}`} />
          </View>
        </View>
        <View style={s.panel}>
          {exercise.sets.map(set => <View key={set.number} style={[s.heading, set.number > 1 && s.rule]}>
            <View style={s.between}>
              <Text style={s.h3}>Serie {set.number}</Text>
              {!completed(set) && <Text style={[s.small, styles.pending]}>Pendiente</Text>}
            </View>
            <Text style={s.text}>{set.reps === null ? 'Reps pendientes' : `${set.reps} reps`} / {
              set.noLoad ? 'Sin carga externa' : set.weight === null ? 'Carga pendiente' : `${numericText(set.weight)} kg`
            }</Text>
          </View>)}
        </View>
      </Page>
    </SafeAreaView>
  </Modal>;
}

export default function HistoryDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const store = useStore();
  const session = store.session(Number(id));
  const [selectedId, setSelectedId] = useState<number | null>(null);
  if (!session?.finished) return <Page><Empty title="Sesión no disponible" icon="calendar-outline" /></Page>;
  const selected = session.items.find(exercise => exercise.id === selectedId);

  return <Page>
    <Heading title={session.routine} subtitle={`${dateText(session.started)} / ${dateText(session.started, true)}`} />
    <Text style={[s.text, s.mint]}>{dayName(session.day)}</Text>
    <View style={s.wrap}>
      <View style={[s.row, styles.legend]}><View style={[styles.dot, styles.completeDot]} /><Text style={s.small}>Completas</Text></View>
      <View style={[s.row, styles.legend]}><View style={[styles.dot, styles.pendingDot]} /><Text style={s.small}>Pendientes</Text></View>
    </View>
    <View style={styles.grid}>
      {session.items.map(exercise => <ExerciseCard key={exercise.id} exercise={exercise} onPress={() => setSelectedId(exercise.id)} />)}
    </View>
    {selected && <ExerciseDetails exercise={selected} onClose={() => setSelectedId(null)} />}
  </Page>;
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  card: { width: '48.5%', gap: 6, padding: 10 },
  cardTop: { alignItems: 'center', position: 'relative' },
  chevron: { position: 'absolute', top: 0, right: 0 },
  ring: { width: ringSize, height: ringSize, justifyContent: 'center', alignItems: 'center' },
  ringIcon: { position: 'absolute' },
  legend: { gap: 6, marginRight: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  completeDot: { backgroundColor: colors.mint },
  pendingDot: { backgroundColor: colors.danger },
  pending: { color: colors.danger },
  detailHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
});
