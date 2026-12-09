import { Alert, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { useStore } from './database';
import { dateText, dayName, days } from './model';
import type { Routine, SessionSummary, Weekday } from './model';
import { Chip, errorMessage, Icon, IconButton, pagePadding, s } from './ui';

export function WeekdayPicker({ selected, today, scheduledDays, onChange }: {
  selected: Weekday; today?: Weekday; scheduledDays?: ReadonlySet<Weekday>; onChange: (day: Weekday) => void;
}) {
  const { width } = useWindowDimensions();
  const contentWidth = width - 2 * pagePadding;
  const minRowWidth = days.length * 44;
  // Borrow from the page gutters before shrinking the touch targets.
  const bleed = Math.min(pagePadding, Math.max(0, (minRowWidth - contentWidth) / 2));
  const gap = Math.min(5, Math.max(0, (contentWidth + 2 * bleed - minRowWidth) / (days.length - 1)));

  return <View style={scheduledDays
    ? [styles.week, { gap, marginHorizontal: -bleed }]
    : [s.wrap, styles.days]}>
    {days.map(day => {
      const marked = scheduledDays?.has(day.id);
      return <Chip key={day.id} label={day.short}
        accessibilityLabel={`${day.label}${day.id === today ? ', hoy' : ''}${marked ? ', con ejercicios' : ''}`}
        selected={day.id === selected} marked={marked} style={scheduledDays && styles.weekChip}
        onPress={() => onChange(day.id)} />;
    })}
  </View>;
}

export function SessionCard({ session, showDate = true, showTime = true }: {
  session: SessionSummary; showDate?: boolean; showTime?: boolean;
}) {
  const time = showTime ? dateText(session.started, true) : '';
  const date = showDate ? dateText(session.started) : '';
  const label = time || dateText(session.started);
  const timestamp = [date, time].filter(Boolean).join(' / ');
  return <Pressable accessibilityRole="button" accessibilityLabel={`Ver detalle de ${session.routine}, ${label}`}
    onPress={() => router.push(`/history/${session.id}`)}
    style={({ pressed }) => [s.panel, s.between, pressed && s.pressed]}>
    <View style={[s.grow, s.stack]}>
      {!!timestamp && <Text style={[s.small, s.mint]}>{timestamp}</Text>}
      <Text style={s.h3}>{session.routine}</Text>
      <Text style={s.small}>{session.day ? `Plan del ${dayName(session.day).toLowerCase()}` : 'Rutina libre'} / {session.exercises} {session.exercises === 1 ? 'ejercicio' : 'ejercicios'}</Text>
    </View>
    <Icon name="chevron-forward" />
  </Pressable>;
}

export function useDeleteRoutine(routine: Pick<Routine, 'id' | 'name' | 'weekly'>, onDeleted: () => void) {
  const store = useStore();

  return function confirmDeletion() {
    const target = routine.weekly ? `el plan semanal «${routine.name}» y sus listas de todos los días` : `la rutina libre «${routine.name}»`;
    Alert.alert('¿Eliminar rutina?', `Se eliminará ${target}. Tus entrenamientos registrados y en curso se conservan.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress() {
          try {
            store.deleteRoutine(routine.id);
            onDeleted();
          } catch (error) {
            Alert.alert('No se pudo eliminar la rutina', errorMessage(error));
          }
        },
      },
    ]);
  };
}

export function DeleteRoutineButton({ routine, onDeleted }: {
  routine: Pick<Routine, 'id' | 'name' | 'weekly'>; onDeleted: () => void;
}) {
  const confirmDeletion = useDeleteRoutine(routine, onDeleted);
  return <IconButton label={`Eliminar rutina ${routine.name}`} icon="trash-outline" onPress={confirmDeletion} />;
}

const styles = StyleSheet.create({
  days: { gap: 5 },
  week: { flexDirection: 'row' },
  weekChip: { flex: 1, minWidth: 0, paddingHorizontal: 0, paddingBottom: 7 },
});
