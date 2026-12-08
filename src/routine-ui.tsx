import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useStore } from './database';
import { dateText, dayName, days } from './model';
import type { Routine, SessionSummary, Weekday } from './model';
import { Chip, errorMessage, Icon, IconButton, s } from './ui';

export function WeekdayPicker({ selected, today, onChange }: {
  selected: Weekday; today?: Weekday; onChange: (day: Weekday) => void;
}) {
  return <View style={[s.wrap, styles.days]}>
    {days.map(day => <Chip key={day.id} label={day.short}
      accessibilityLabel={day.id === today ? `${day.label}, hoy` : day.label}
      selected={day.id === selected} onPress={() => onChange(day.id)} />)}
  </View>;
}

export function SessionCard({ session, showDate = true }: { session: SessionSummary; showDate?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={`Ver detalle de ${session.routine}, ${dateText(session.started, true)}`}
    onPress={() => router.push(`/history/${session.id}`)}
    style={({ pressed }) => [s.panel, s.between, pressed && s.pressed]}>
    <View style={[s.grow, s.stack]}>
      <Text style={[s.small, s.mint]}>{showDate && `${dateText(session.started)} / `}{dateText(session.started, true)}</Text>
      <Text style={s.h3}>{session.routine}</Text>
      <Text style={s.small}>{session.day ? `Plan del ${dayName(session.day).toLowerCase()}` : 'Rutina libre'} / {session.exercises} {session.exercises === 1 ? 'ejercicio' : 'ejercicios'}</Text>
    </View>
    <Icon name="chevron-forward" />
  </Pressable>;
}

export function DeleteFreeRoutineButton({ routine, onDeleted }: {
  routine: Pick<Routine, 'id' | 'name'>; onDeleted: () => void;
}) {
  const store = useStore();

  function confirmDeletion() {
    Alert.alert('¿Eliminar rutina libre?', `Se eliminará «${routine.name}». Tus entrenamientos registrados y en curso se conservan.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress() {
          try {
            store.deleteFreeRoutine(routine.id);
            onDeleted();
          } catch (error) {
            Alert.alert('No se pudo eliminar la rutina', errorMessage(error));
          }
        },
      },
    ]);
  }

  return <IconButton label={`Eliminar rutina ${routine.name}`} icon="trash-outline" onPress={confirmDeletion} />;
}

const styles = StyleSheet.create({ days: { gap: 5 } });
