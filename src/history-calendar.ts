import { dateInWeek, days, weekday } from './model.ts';
import type { SessionSummary } from './model.ts';

export function calendarDayKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addCalendarDays(date: Date, count: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + count);
}

export function monthStart(date: Date, offset = 0) {
  return new Date(date.getFullYear(), date.getMonth() + offset, 1);
}

export function historyWeek(date: Date) {
  return days.map(day => dateInWeek(date, day.id));
}

export function calendarMonth(date: Date) {
  const first = monthStart(date);
  const monday = dateInWeek(first, 1);
  const last = addCalendarDays(monthStart(date, 1), -1);
  const rows = Math.ceil((last.getDate() + weekday(first) - 1) / 7);
  return Array.from({ length: rows }, (_, row) => historyWeek(addCalendarDays(monday, row * 7)));
}

export function groupSessionsByDay(sessions: SessionSummary[]) {
  const groups = new Map<string, SessionSummary[]>();
  for (const session of sessions) {
    const key = calendarDayKey(new Date(session.started));
    const existing = groups.get(key);
    if (existing) existing.push(session);
    else groups.set(key, [session]);
  }
  return groups;
}

const monthName = new Intl.DateTimeFormat('es-PE', { month: 'long' });
export const monthLabel = new Intl.DateTimeFormat('es-PE', { month: 'long', year: 'numeric' });
export const historyDayLabel = new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long' });
export const fullDayLabel = new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export function weekLabel(first: Date, last: Date) {
  const start = first.getDate();
  const end = last.getDate();
  if (first.getFullYear() !== last.getFullYear()) return `${start} de ${monthLabel.format(first)} al ${end} de ${monthLabel.format(last)}`;
  if (first.getMonth() !== last.getMonth()) {
    return `${start} de ${monthName.format(first).toLocaleLowerCase('es-PE')} al ${end} de ${monthLabel.format(last)}`;
  }
  return `${start} al ${end} de ${monthLabel.format(last)}`;
}

export function trainingSummary(workouts: number, trainingDays: number) {
  return `${workouts} ${workouts === 1 ? 'entrenamiento' : 'entrenamientos'} · ${trainingDays} ${trainingDays === 1 ? 'día activo' : 'días activos'}`;
}
