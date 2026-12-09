export const groups = ['Pecho', 'Espalda', 'Piernas', 'Glúteos', 'Pantorrillas', 'Hombros', 'Trapecios', 'Bíceps', 'Tríceps', 'Antebrazos', 'Abdomen', 'Cuerpo completo'] as const;
export type Group = typeof groups[number];
export const days = [
  { id: 1, label: 'Lunes', short: 'Lu' },
  { id: 2, label: 'Martes', short: 'Ma' },
  { id: 3, label: 'Miércoles', short: 'Mi' },
  { id: 4, label: 'Jueves', short: 'Ju' },
  { id: 5, label: 'Viernes', short: 'Vi' },
  { id: 6, label: 'Sábado', short: 'Sá' },
  { id: 7, label: 'Domingo', short: 'Do' },
] as const;
export type Weekday = typeof days[number]['id'];
export type Day = 0 | Weekday;

export function weekday(date: Date): Weekday {
  const day = date.getDay();
  return day ? day as Weekday : 7;
}

export function dateInWeek(date: Date, day: Weekday) {
  const result = new Date(date);
  result.setDate(result.getDate() + day - weekday(date));
  return result;
}

export function localDayRange(date: Date) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return [start.toISOString(), end.toISOString()] as const;
}

export function dayName(day: Day) {
  return days.find(item => item.id === day)?.label ?? 'Sin asignar días';
}

export type Profile = { weight: number | null; height: number | null };
export type ExerciseInput = { name: string; muscle: Group; equipment: string; instructions: string };
export type Exercise = ExerciseInput & { id: number; custom: 0 | 1 };
export type Planned = { exerciseId: number; name: string; muscle: Group; sets: number; reps: number };
export type Routine = { id: number; name: string; weekly: 0 | 1; lists: Partial<Record<Day, Planned[]>> };
export type RoutineInput = Omit<Routine, 'id'>;
export type SessionSummary = { id: number; routine: string; day: Day; started: string; finished: string | null; exercises: number };
export type SetEntry = { number: number; reps: number | null; weight: number | null; noLoad: 0 | 1 };
export type WorkoutSet = SetEntry & { loadCleared: 0 | 1 };
export type SessionExercise = { id: number; name: string; muscle: Group; goalSets: number; goalReps: number; sets: SetEntry[] };
export type WorkoutExercise = Omit<SessionExercise, 'sets'> & { sets: WorkoutSet[] };
export type Session = SessionSummary & { items: SessionExercise[] };

export function decimal(text: string): number | null | undefined {
  const value = text.trim().replace(',', '.');
  if (!value) return null;
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)) return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

export function integer(text: string): number | null | undefined {
  const value = text.trim();
  if (!value) return null;
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value))) return undefined;
  return Number(value);
}

const numberFormat = new Intl.NumberFormat('es-ES', { useGrouping: false, maximumFractionDigits: 15 });

export function numericText(value: number | null) {
  return value === null ? '' : numberFormat.format(value);
}

export function dateText(iso: string, time = false) {
  const date = new Date(iso);
  return new Intl.DateTimeFormat('es-PE', time
    ? { hour: 'numeric', minute: '2-digit' }
    : { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

export function matchesExercise(exercise: Exercise, query: string) {
  const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const searchable = normalize(`${exercise.name} ${exercise.muscle} ${exercise.equipment}`);
  return normalize(query).trim().split(/\s+/).every(word => searchable.includes(word));
}

const exercisesPerPage = 10;

export function catalogPage(items: Exercise[], query: string, group: Group | null, requestedPage: number) {
  const matching = items.filter(item => (!group || item.muscle === group) && matchesExercise(item, query));
  const pageCount = Math.ceil(matching.length / exercisesPerPage);
  const index = Math.max(0, Math.min(requestedPage, pageCount - 1));
  const start = index * exercisesPerPage;
  return { items: matching.slice(start, start + exercisesPerPage), index, pageCount };
}

export function completed(set: SetEntry) {
  return set.reps !== null && (set.weight !== null || set.noLoad === 1);
}

export const maxSets = 100;
