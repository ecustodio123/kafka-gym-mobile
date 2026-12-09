import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { calendarDayKey, calendarMonth, fullDayLabel, monthLabel, monthStart, trainingSummary } from './history-calendar';
import { days } from './model';
import type { SessionSummary } from './model';
import { colors, Heading, IconButton, Page, s } from './ui';

export function HistoryCalendar({ selected, today, sessionsByDay, onSelect, onClose }: {
  selected: Date; today: Date; sessionsByDay: ReadonlyMap<string, SessionSummary[]>;
  onSelect: (date: Date) => void; onClose: () => void;
}) {
  const [month, setMonth] = useState(() => monthStart(selected));
  const selectedKey = calendarDayKey(selected);
  const todayKey = calendarDayKey(today);
  const rows = calendarMonth(month);
  const summary = rows.flat().filter(date => date.getMonth() === month.getMonth())
    .map(date => sessionsByDay.get(calendarDayKey(date))?.length ?? 0);
  const workouts = summary.reduce((total, count) => total + count, 0);
  const trainingDays = summary.filter(Boolean).length;

  return <Modal animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
    <SafeAreaView accessibilityViewIsModal style={s.page}>
      <Page>
        <View style={s.row}>
          <IconButton icon="close" label="Cerrar calendario" onPress={onClose} />
          <View style={s.grow}><Heading title="Calendario" /></View>
        </View>
        <View style={s.between}>
          <IconButton icon="chevron-back" label="Mes anterior" onPress={() => setMonth(current => monthStart(current, -1))} />
          <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[s.h3, s.grow, styles.month]}>
            {monthLabel.format(month)}
          </Text>
          <IconButton icon="chevron-forward" label="Mes siguiente" onPress={() => setMonth(current => monthStart(current, 1))} />
        </View>
        <View>
          <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {days.map(day => <Text key={day.id} style={[s.small, s.center, styles.column]}>{day.short}</Text>)}
          </View>
          {rows.map(week => <View key={calendarDayKey(week[0]!)} style={styles.row}>
            {week.map(date => {
              const key = calendarDayKey(date);
              if (date.getMonth() !== month.getMonth()) return <View key={key} style={styles.column} />;

              const count = sessionsByDay.get(key)?.length ?? 0;
              const active = key === selectedKey;
              const isToday = key === todayKey;
              return <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: active }}
                accessibilityLabel={`${fullDayLabel.format(date)}${isToday ? ', hoy' : ''}, ${count} ${count === 1 ? 'entrenamiento' : 'entrenamientos'}`}
                onPress={() => onSelect(date)}
                style={({ pressed }) => [styles.column, styles.day, isToday && styles.today, active && styles.selected, pressed && s.pressed]}>
                <Text style={[s.text, (isToday || active) && s.mint]}>{date.getDate()}</Text>
                {!!count && <View style={styles.dot} />}
              </Pressable>;
            })}
          </View>)}
        </View>
        <View style={s.heading}>
          <Text style={[s.text, s.mint]}>{trainingSummary(workouts, trainingDays)}</Text>
          <Text style={s.muted}>Los puntos marcan los días en que entrenaste. Toca una fecha para ver su semana.</Text>
        </View>
      </Page>
    </SafeAreaView>
  </Modal>;
}

const styles = StyleSheet.create({
  month: { textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 34 },
  column: { flex: 1, minWidth: 0 },
  day: { minHeight: 44, justifyContent: 'center', alignItems: 'center', paddingBottom: 6,
    borderRadius: 10, borderWidth: 1, borderColor: 'transparent' },
  today: { borderColor: colors.border },
  selected: { backgroundColor: colors.mintDeep, borderColor: colors.mint },
  dot: { position: 'absolute', bottom: 5, width: 5, height: 5, borderRadius: 3, backgroundColor: colors.mint },
});
