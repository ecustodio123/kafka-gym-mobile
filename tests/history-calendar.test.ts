import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calendarDayKey, calendarMonth, groupSessionsByDay, historyWeek, weekLabel } from '../src/history-calendar.ts';
import type { SessionSummary } from '../src/model.ts';

test('las semanas y los meses del historial conservan sus días al cambiar de año', () => {
  const week = historyWeek(new Date(2026, 0, 1));
  assert.deepEqual(week.map(calendarDayKey), [
    '2025-12-29', '2025-12-30', '2025-12-31', '2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04',
  ]);
  assert.equal(weekLabel(week[0]!, week[6]!), '29 de diciembre de 2025 al 4 de enero de 2026');
  const lastNovemberWeek = historyWeek(new Date(2026, 11, 2));
  assert.equal(weekLabel(lastNovemberWeek[0]!, lastNovemberWeek[6]!), '30 de noviembre al 6 de diciembre de 2026');
  const february = calendarMonth(new Date(2024, 1, 29)).flat();
  assert.equal(calendarDayKey(february[0]!), '2024-01-29');
  assert.equal(calendarDayKey(february.at(-1)!), '2024-03-03');
  assert.equal(february.filter(day => day.getMonth() === 1).length, 29);
});

test('el historial agrupa entrenamientos por fecha local y conserva el orden del día', () => {
  const session = (id: number, date: Date): SessionSummary => ({
    id, routine: 'Plan', day: 0, started: date.toISOString(), finished: date.toISOString(), exercises: 1,
  });
  const groups = groupSessionsByDay([
    session(4, new Date(2026, 11, 9, 0, 5)),
    session(3, new Date(2026, 11, 8, 23, 55)),
    session(2, new Date(2026, 11, 8, 8, 30)),
  ]);
  assert.deepEqual(groups.get('2026-12-09')?.map(item => item.id), [4]);
  assert.deepEqual(groups.get('2026-12-08')?.map(item => item.id), [3, 2]);
});
