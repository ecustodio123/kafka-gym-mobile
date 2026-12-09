import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { dayName, type Routine, type Weekday } from './model';
import { useDeleteRoutine } from './routine-ui';
import { Button, colors, Icon, IconButton, s } from './ui';

export function WeeklyPlanCard({ routine, day, disabled, menuOpen, onToggleMenu, onStart, onEdit, onDeleted }: {
  routine: Routine; day: Weekday; disabled: boolean; menuOpen: boolean;
  onToggleMenu: () => void; onStart: () => void; onEdit: () => void; onDeleted: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const confirmDeletion = useDeleteRoutine(routine, onDeleted);
  const exercises = routine.lists[day] ?? [];
  const count = exercises.length;
  const dayLabel = dayName(day);

  return <View style={s.panel}>
    <View style={s.between}>
      <View style={[s.grow, styles.heading]}>
        <Text accessibilityRole="header" style={[s.h3, styles.title]}>{routine.name}</Text>
        <Text style={s.small}>{dayLabel} · {count} {count === 1 ? 'ejercicio' : 'ejercicios'}</Text>
      </View>
      <IconButton icon="ellipsis-horizontal" label={`Opciones de ${routine.name}`} expanded={menuOpen} onPress={onToggleMenu} />
    </View>
    {menuOpen && <View style={styles.menu}>
      <Pressable accessibilityRole="button" onPress={() => {
        onToggleMenu();
        onEdit();
      }} style={({ pressed }) => [styles.menuItem, pressed && s.pressed]}>
        <Icon name="create-outline" size={18} />
        <Text style={[s.text, styles.actionText]}>Editar rutina</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => {
        onToggleMenu();
        confirmDeletion();
      }} style={({ pressed }) => [styles.menuItem, styles.separator, pressed && s.pressed]}>
        <Icon name="trash-outline" size={18} color={colors.danger} />
        <Text style={[s.text, styles.actionText, styles.destructive]}>Eliminar rutina</Text>
      </Pressable>
    </View>}
    {count > 0 ? <>
      <View style={styles.separator}>
        {(expanded ? exercises : exercises.slice(0, 3)).map((item, index) => (
          <View key={item.exerciseId} style={[s.between, styles.exercise, index > 0 && styles.separator]}>
            <Text style={[s.text, s.grow]} numberOfLines={2}>{item.name}</Text>
            {item.sets > 0 && item.reps > 0 && <Text style={[s.small, styles.goal]}
              accessibilityLabel={`${item.sets} series de ${item.reps} repeticiones`}>{item.sets} × {item.reps}</Text>}
          </View>
        ))}
        {count > 3 && <Pressable accessibilityRole="button" accessibilityState={{ expanded }}
          onPress={() => setExpanded(!expanded)}
          style={({ pressed }) => [s.row, styles.more, styles.separator, pressed && s.pressed]}>
          <Text style={[s.small, s.mint, styles.actionText]}>{expanded ? 'Mostrar menos' : `Ver los ${count} ejercicios`}</Text>
          <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={16} />
        </Pressable>}
      </View>
      <Button label="Iniciar entrenamiento" icon="play" disabled={disabled} onPress={onStart} />
    </> : <>
      <Text style={s.muted}>Sin ejercicios el {dayLabel.toLowerCase()}</Text>
      <Button label="Editar rutina" icon="create-outline" secondary onPress={onEdit} />
    </>}
  </View>;
}

const styles = StyleSheet.create({
  heading: { gap: 4 },
  title: { fontSize: 20 },
  menu: { alignSelf: 'flex-end', maxWidth: '100%', borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.raised, borderRadius: 12 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 12, paddingVertical: 6 },
  actionText: { flexShrink: 1 },
  destructive: { color: colors.danger },
  separator: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  exercise: { minHeight: 44, paddingVertical: 7 },
  goal: { fontVariant: ['tabular-nums'], textAlign: 'right', maxWidth: '40%' },
  more: { minHeight: 44, justifyContent: 'space-between', paddingVertical: 6 },
});
