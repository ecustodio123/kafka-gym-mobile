import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { catalogPage, completed, dateInWeek, decimal, integer, localDayRange, matchesExercise, weekday } from '../src/model.ts';
import type { Exercise, Planned } from '../src/model.ts';
import { expandedSeed, seed } from '../src/catalog.ts';
import { groups } from '../src/model.ts';
import { createStore, migrate } from '../src/store.ts';
import { suggestedLoad } from '../src/workout-sets.ts';

type Value = string | number | null;

function database(path: string) {
  const sqlite = new DatabaseSync(path);
  const db = {
    execSync: (query: string) => sqlite.exec(query),
    runSync: (query: string, ...values: Value[]) => {
      const result = sqlite.prepare(query).run(...values);
      return { changes: Number(result.changes), lastInsertRowId: Number(result.lastInsertRowid) };
    },
    getFirstSync: <T>(query: string, ...values: Value[]) => {
      const row = sqlite.prepare(query).get(...values);
      return row ? { ...row } as T : null;
    },
    getAllSync: <T>(query: string, ...values: Value[]) => sqlite.prepare(query).all(...values).map(row => ({ ...row }) as T),
    withTransactionSync(work: () => void) {
      sqlite.exec('BEGIN');
      try {
        work();
        sqlite.exec('COMMIT');
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
  } as Parameters<typeof migrate>[0];
  migrate(db);
  return { store: createStore(db), sqlite, close: () => sqlite.close() };
}

function plan(exercise: Exercise, sets: number, reps: number): Planned {
  return { exerciseId: exercise.id, name: exercise.name, muscle: exercise.muscle, sets, reps };
}

test('la bienvenida se guarda al actualizar una base con datos y persiste al reabrir', () => {
  const directory = mkdtempSync(join(tmpdir(), 'kafka-gym-welcome-'));
  const path = join(directory, 'workout.sqlite');
  try {
    const previous = database(path);
    try {
      previous.store.saveProfile({ weight: 75, height: 170 });
      previous.sqlite.exec('DROP TABLE app_preferences; PRAGMA user_version = 3');
    } finally {
      previous.close();
    }
    const updated = database(path);
    try {
      assert.equal(updated.store.welcomeSeen(), false);
      updated.store.completeWelcome();
      updated.store.completeWelcome();
    } finally {
      updated.close();
    }
    const reopened = database(path);
    try {
      assert.equal(reopened.store.welcomeSeen(), true);
      assert.deepEqual(reopened.store.profile(), { weight: 75, height: 170 });
    } finally {
      reopened.close();
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('perfil y rutina de dos días sobreviven al cierre y conservan el historial', () => {
  const directory = mkdtempSync(join(tmpdir(), 'kafka-gym-'));
  const path = join(directory, 'workout.sqlite');
  try {
    const first = database(path);
    const { store } = first;
    assert.deepEqual(store.profile(), { weight: null, height: null });
    store.saveProfile({ weight: 72.5, height: 178 });
    const catalog = store.exercises();
    assert.equal(catalog.length, 100);
    assert.equal(new Set(catalog.map(exercise => exercise.name)).size, catalog.length);
    assert.deepEqual(new Set(catalog.map(exercise => exercise.muscle)), new Set(groups));
    const chest = catalog.find(item => item.name === 'Press de banca')!;
    const legs = catalog.find(item => item.name === 'Sentadilla')!;
    const triceps = catalog.find(item => matchesExercise(item, 'extension de triceps'))!;
    const id = store.saveRoutine({
      name: 'Fuerza semanal', weekly: 1, lists: { 1: [plan(chest, 2, 10), plan(triceps, 1, 12)], 3: [plan(legs, 3, 8)] },
    });
    assert.throws(() => store.start(id, 2));
    const begin = new Date().toISOString();
    const sessionId = store.start(id, 1);
    assert.equal(store.start(id, 1), sessionId);
    assert.equal(store.start(id, 3), sessionId);
    const session = store.session(sessionId)!;
    assert.ok(session.started >= begin);
    assert.deepEqual(session.items.map(item => item.name), ['Press de banca', 'Extensión de tríceps']);
    const item = session.items[0];
    assert.equal(store.saveSet(sessionId, item.id, { number: 1, reps: 9, weight: 42.5, noLoad: 0 }), 1);
    assert.equal(store.saveSet(sessionId, item.id, { number: 2, reps: 8, weight: null, noLoad: 1 }), 1);
    const tricepsItem = session.items[1];
    assert.equal(store.saveSet(sessionId, tricepsItem.id, { number: 1, reps: null, weight: 0, noLoad: 0 }), 1);
    first.close();

    const second = database(path);
    try {
      const reopened = second.store;
      assert.equal(reopened.exercises().length, 100);
      assert.deepEqual(reopened.profile(), { weight: 72.5, height: 178 });
      assert.equal(reopened.active()?.id, sessionId);
      assert.deepEqual(reopened.routine(id)?.lists[3]?.map(item => item.name), ['Sentadilla']);
      const resumed = reopened.session(sessionId)!;
      assert.deepEqual(resumed.items[0].sets, [
        { number: 1, reps: 9, weight: 42.5, noLoad: 0 },
        { number: 2, reps: 8, weight: null, noLoad: 1 },
      ]);
      assert.deepEqual(resumed.items[1].sets[0], { number: 1, reps: null, weight: 0, noLoad: 0 });
      assert.equal(completed(resumed.items[1].sets[0]), false);
      const realDate = new Date(resumed.started);
      assert.deepEqual(reopened.historyOn(realDate), []);
      reopened.finish(sessionId);
      assert.equal(reopened.active(), null);
      assert.deepEqual(reopened.historyOn(realDate).map(item => item.id), [sessionId]);
      const followingDate = new Date(realDate);
      followingDate.setDate(followingDate.getDate() + 1);
      assert.deepEqual(reopened.historyOn(followingDate), []);
      assert.equal(reopened.history()[0].id, sessionId);
      assert.equal(reopened.saveSet(sessionId, item.id, { number: 1, reps: 1, weight: 1, noLoad: 0 }), 0);
      reopened.saveExercise({ ...chest, name: 'Press plano' }, chest.id);
      reopened.saveRoutine({ name: 'Semana nueva', weekly: 1, lists: { 1: [plan(chest, 4, 6)], 3: [plan(legs, 2, 10)] } }, id);
      assert.deepEqual(reopened.session(sessionId)?.items, resumed.items);
      assert.equal(reopened.session(sessionId)?.routine, 'Fuerza semanal');
      const next = reopened.session(reopened.start(id, 1))!;
      assert.equal(next.routine, 'Semana nueva');
      assert.equal(next.items[0].name, 'Press plano');
      assert.equal(next.items[0].goalSets, 4);
      assert.equal(next.items[0].goalReps, 6);
    } finally {
      second.close();
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('lista única, ejercicio personalizado, cero kg y edición posterior', () => {
  const directory = mkdtempSync(join(tmpdir(), 'kafka-gym-'));
  const path = join(directory, 'workout.sqlite');
  const first = database(path);
  try {
    const { store } = first;
    const customId = store.saveExercise({ name: 'Remo en anillas', muscle: 'Espalda', equipment: 'Anillas', instructions: 'Acerca el pecho a las manos.' });
    const exercise = store.exercises().find(item => item.id === customId)!;
    const other = store.exercises().find(item => item.name === 'Flexiones')!;
    const id = store.saveRoutine({ name: 'Libre', weekly: 0, lists: { 0: [plan(other, 1, 12), plan(exercise, 2, 8)] } });
    const session = store.session(store.start(id, 0))!;
    const set = { number: 1, reps: 8, weight: 0, noLoad: 0 } as const;
    store.saveSet(session.id, session.items[1].id, set);
    first.close();

    const second = database(path);
    try {
      const resumed = second.store.session(second.store.active()!.id)!;
      assert.deepEqual(resumed.items.map(item => item.name), ['Flexiones', 'Remo en anillas']);
      assert.deepEqual(resumed.items[1].sets[0], set);
      assert.ok(completed(resumed.items[1].sets[0]));
      second.store.finish(session.id);
      second.store.saveRoutine({ name: 'Libre actualizada', weekly: 0, lists: { 0: [plan(exercise, 1, 5)] } }, id);
      assert.deepEqual(second.store.session(session.id)?.items, resumed.items);
      assert.equal(second.store.history()[0].routine, 'Libre');
      assert.deepEqual(second.store.routine(id)?.lists[0]?.map(item => item.name), ['Remo en anillas']);
    } finally {
      second.close();
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('los campos distinguen valores válidos, vacíos y errores', () => {
  for (const value of ['42,5', '42.5']) assert.equal(decimal(value), 42.5);
  assert.equal(decimal('0'), 0);
  assert.equal(decimal(''), null);
  assert.equal(decimal('-2'), undefined);
  assert.equal(decimal('2e3'), undefined);
  assert.equal(integer('0'), 0);
  assert.equal(integer(''), null);
  assert.equal(integer('1.5'), undefined);
});

test('la semana empieza el lunes y el historial usa los límites del día local', () => {
  const sunday = new Date(2026, 11, 6, 15, 30);
  assert.equal(weekday(sunday), 7);
  assert.deepEqual(dateInWeek(sunday, 1), new Date(2026, 10, 30, 15, 30));
  const monday = new Date(2026, 11, 7, 13);
  assert.equal(weekday(monday), 1);
  assert.deepEqual(localDayRange(monday), [
    new Date(2026, 11, 7).toISOString(),
    new Date(2026, 11, 8).toISOString(),
  ]);
});

test('una actualización desde la versión 1 amplía el catálogo y conserva sus referencias', () => {
  const directory = mkdtempSync(join(tmpdir(), 'kafka-gym-catalog-'));
  const path = join(directory, 'workout.sqlite');

  try {
    const previous = database(path);
    let routineId: number;
    let sessionId: number;
    let customId: number;

    try {
      // Recreate the original catalogue before adding records as a version 1 user.
      previous.sqlite.prepare('DELETE FROM exercises WHERE id > ?').run(seed.length);
      previous.sqlite.exec('ALTER TABLE session_sets DROP COLUMN loadCleared; DROP TABLE app_preferences; PRAGMA user_version = 1');
      const exercise = previous.store.exercises().find(item => item.name === 'Press de banca')!;
      previous.store.saveExercise({ ...exercise, name: 'Mi press plano' }, exercise.id);
      const duplicate = expandedSeed.find(item => item.name === 'Press plano con mancuernas')!;
      customId = previous.store.saveExercise({ ...duplicate, instructions: 'Mis indicaciones.' });
      routineId = previous.store.saveRoutine({ name: 'Fuerza', weekly: 0, lists: { 0: [plan(exercise, 1, 8)] } });
      sessionId = previous.store.start(routineId, 0);
      previous.store.finish(sessionId);
    } finally {
      previous.close();
    }

    const updated = database(path);
    try {
      const catalog = updated.store.exercises();
      assert.equal(catalog.length, 100);
      assert.ok(catalog.some(item => item.muscle === 'Glúteos' && item.custom === 0));
      assert.deepEqual(catalog.filter(item => item.name === 'Press plano con mancuernas').map(item => item.id), [customId]);
      assert.equal(catalog.find(item => item.id === customId)?.instructions, 'Mis indicaciones.');
      assert.equal(updated.store.routine(routineId)?.lists[0]?.[0].name, 'Mi press plano');
      assert.equal(updated.store.session(sessionId)?.items[0].name, 'Mi press plano');
      assert.equal(updated.sqlite.prepare('PRAGMA user_version').get()?.user_version, 4);
    } finally {
      updated.close();
    }

    const reopened = database(path);
    try {
      assert.equal(reopened.store.exercises().length, 100);
    } finally {
      reopened.close();
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('el catálogo filtra antes de paginar y ajusta páginas que dejan de existir', () => {
  const exercises = [...seed, ...expandedSeed].map((exercise, index): Exercise => ({
    ...exercise, id: index + 1, custom: 0,
  }));

  const first = catalogPage(exercises, '', null, 0);
  const second = catalogPage(exercises, '', null, 1);
  assert.equal(first.pageCount, 10);
  assert.deepEqual(first.items, exercises.slice(0, 10));
  assert.deepEqual(second.items, exercises.slice(10, 20));

  const match = catalogPage(exercises, 'hip thrust', 'Glúteos', 9);
  assert.equal(match.index, 0);
  assert.equal(match.pageCount, 1);
  assert.equal(match.items[0]?.name, 'Elevación de cadera con barra (hip thrust)');
  assert.deepEqual(catalogPage(exercises, 'hip thrust', 'Tríceps', 1), { items: [], index: 0, pageCount: 0 });
});

test('eliminar rutinas libres y semanales conserva sus sesiones', () => {
  const { store, sqlite, close } = database(':memory:');

  try {
    const exercise = store.exercises()[0];
    const items = [plan(exercise, 1, 8)];
    const freeId = store.saveRoutine({ name: 'Libre', weekly: 0, lists: { 0: items } });
    const emptyId = store.saveRoutine({ name: 'Por error', weekly: 0, lists: {} });
    const weeklyId = store.saveRoutine({ name: 'Semanal', weekly: 1, lists: { 1: items, 3: items } });
    const otherId = store.saveRoutine({ name: 'Otra rutina', weekly: 1, lists: { 1: items } });
    const finishedId = store.start(freeId, 0);
    store.finish(finishedId);
    const activeId = store.start(weeklyId, 3);
    const active = store.session(activeId)!;
    const set = { number: 1, reps: 8, weight: 10, noLoad: 0 } as const;
    store.saveSet(activeId, active.items[0].id, set);

    store.deleteRoutine(freeId);
    store.deleteRoutine(emptyId);
    store.deleteRoutine(weeklyId);

    assert.deepEqual(store.routines().map(item => item.id), [otherId]);
    assert.equal(sqlite.prepare('SELECT COUNT(*) AS total FROM plans WHERE routine_id IN (?, ?)').get(freeId, weeklyId)?.total, 0);
    assert.equal(store.active()?.id, activeId);
    assert.deepEqual(store.session(activeId)?.items[0].sets, [set]);
    assert.deepEqual(store.history().map(item => item.id), [finishedId]);
    assert.equal(store.session(finishedId)?.items[0].name, exercise.name);
  } finally {
    close();
  }
});

test('sugiere la última carga de un ejercicio sin registrar las series que aún no se tocaron', () => {
  const directory = mkdtempSync(join(tmpdir(), 'kafka-gym-sets-'));
  const path = join(directory, 'workout.sqlite');

  try {
    const first = database(path);
    let sessionId: number;
    let exerciseId: number;
    try {
      const [firstExercise, secondExercise] = first.store.exercises();
      const routine = first.store.saveRoutine({
        name: 'Fuerza', weekly: 0, lists: { 0: [plan(firstExercise, 4, 8), plan(secondExercise, 2, 10)] },
      });
      sessionId = first.store.start(routine, 0);
      const [exercise, other] = first.store.session(sessionId)!.items;
      exerciseId = exercise.id;
      first.store.saveSet(sessionId, exerciseId, { number: 1, reps: 8, weight: 10, noLoad: 0 });
      let sets = first.store.workoutExercise(sessionId, exerciseId)!.sets;
      assert.deepEqual(suggestedLoad(sets, 1), { weight: 10, noLoad: 0 });
      assert.equal(sets[1].weight, null);
      assert.equal(suggestedLoad(first.store.workoutExercise(sessionId, other.id)!.sets, 1), null);

      first.store.saveSet(sessionId, exerciseId, { number: 2, reps: 8, weight: 0, noLoad: 0 });
      sets = first.store.workoutExercise(sessionId, exerciseId)!.sets;
      assert.deepEqual(suggestedLoad(sets, 2), { weight: 0, noLoad: 0 });
      first.store.saveSet(sessionId, exerciseId, { number: 3, reps: null, weight: null, noLoad: 0 }, 1);
    } finally {
      first.close();
    }

    const reopened = database(path);
    try {
      let sets = reopened.store.workoutExercise(sessionId, exerciseId)!.sets;
      assert.equal(suggestedLoad(sets, 2), null);
      assert.deepEqual(suggestedLoad(sets, 3), { weight: 0, noLoad: 0 });
      reopened.store.saveSet(sessionId, exerciseId, { number: 3, reps: 8, weight: null, noLoad: 1 });
      sets = reopened.store.workoutExercise(sessionId, exerciseId)!.sets;
      assert.deepEqual(suggestedLoad(sets, 3), { weight: null, noLoad: 1 });
      assert.equal(completed(sets[3]), false);
      reopened.store.finish(sessionId);
      assert.equal(reopened.store.workoutExercise(sessionId, exerciseId), null);
    } finally {
      reopened.close();
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
