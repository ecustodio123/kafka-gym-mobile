import type { SQLiteDatabase } from 'expo-sqlite';
import { expandedSeed, seed } from './catalog.ts';
import { localDayRange, maxSets } from './model.ts';
import type { Day, Exercise, ExerciseInput, Planned, Profile, Routine, RoutineInput, Session, SessionExercise, SessionSummary, SetEntry, WorkoutExercise, WorkoutSet } from './model.ts';

type DB = Pick<SQLiteDatabase, 'execSync' | 'runSync' | 'getFirstSync' | 'getAllSync' | 'withTransactionSync'>;

function insertCatalog(db: DB, catalog: readonly ExerciseInput[]) {
  for (const { name, muscle, equipment, instructions } of catalog) {
    db.runSync(`INSERT INTO exercises (name, muscle, equipment, instructions)
      SELECT ?, ?, ?, ? WHERE NOT EXISTS (
        SELECT 1 FROM exercises WHERE name = ? COLLATE NOCASE AND muscle = ?
      )`, name, muscle, equipment, instructions, name, muscle);
  }
}

function initializeSchema(db: DB) {
  db.execSync(`
    CREATE TABLE profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      weight REAL CHECK (weight > 0), height REAL CHECK (height > 0)
    );
    INSERT INTO profile (id) VALUES (1);
    CREATE TABLE exercises (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, muscle TEXT NOT NULL,
      equipment TEXT NOT NULL, instructions TEXT NOT NULL,
      custom INTEGER NOT NULL DEFAULT 0 CHECK (custom IN (0, 1))
    );
    CREATE TABLE routines (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL,
      weekly INTEGER NOT NULL CHECK (weekly IN (0, 1))
    );
    CREATE TABLE plans (
      routine_id INTEGER NOT NULL REFERENCES routines(id) ON DELETE CASCADE,
      day INTEGER NOT NULL CHECK (day BETWEEN 0 AND 7), position INTEGER NOT NULL,
      exercise_id INTEGER NOT NULL REFERENCES exercises(id),
      sets INTEGER NOT NULL CHECK (sets BETWEEN 1 AND ${maxSets}),
      reps INTEGER NOT NULL CHECK (reps > 0),
      PRIMARY KEY (routine_id, day, position),
      UNIQUE (routine_id, day, exercise_id)
    );
    CREATE TABLE sessions (
      id INTEGER PRIMARY KEY, routine TEXT NOT NULL,
      day INTEGER NOT NULL CHECK (day BETWEEN 0 AND 7),
      started TEXT NOT NULL, finished TEXT
    );
    CREATE UNIQUE INDEX one_active_session ON sessions ((1)) WHERE finished IS NULL;
    CREATE INDEX session_order ON sessions (started DESC, id DESC);
    CREATE TABLE session_exercises (
      id INTEGER PRIMARY KEY,
      session_id INTEGER NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
      position INTEGER NOT NULL, name TEXT NOT NULL, muscle TEXT NOT NULL,
      goalSets INTEGER NOT NULL, goalReps INTEGER NOT NULL,
      UNIQUE (session_id, position)
    );
    CREATE TABLE session_sets (
      exercise_id INTEGER NOT NULL REFERENCES session_exercises(id) ON DELETE CASCADE,
      number INTEGER NOT NULL, reps INTEGER CHECK (reps >= 0), weight REAL CHECK (weight >= 0),
      noLoad INTEGER NOT NULL DEFAULT 0 CHECK (noLoad IN (0, 1)),
      CHECK (noLoad = 0 OR weight IS NULL),
      PRIMARY KEY (exercise_id, number)
    );
  `);
  insertCatalog(db, seed);
}

export function migrate(db: DB) {
  db.execSync('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
  const version = db.getFirstSync<{ user_version: number }>('PRAGMA user_version')?.user_version ?? 0;
  if (version >= 4) return;

  db.withTransactionSync(() => {
    if (version === 0) initializeSchema(db);
    if (version < 2) insertCatalog(db, expandedSeed);
    if (version < 3) db.execSync(`ALTER TABLE session_sets ADD COLUMN loadCleared INTEGER
      NOT NULL DEFAULT 0 CHECK (loadCleared IN (0, 1));`);
    db.execSync(`
      CREATE TABLE app_preferences (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        welcome_seen INTEGER NOT NULL DEFAULT 0 CHECK (welcome_seen IN (0, 1))
      );
      INSERT INTO app_preferences (id) VALUES (1);
      PRAGMA user_version = 4;
    `);
  });
}

const planQuery = `
  SELECT plans.day, exercise_id AS exerciseId, exercises.name, exercises.muscle, sets, reps
  FROM plans JOIN exercises ON exercises.id = plans.exercise_id
  WHERE routine_id = ?`;
const sessionQuery = `
  SELECT sessions.*, (SELECT COUNT(*) FROM session_exercises WHERE session_id = sessions.id) AS exercises
  FROM sessions`;

export function createStore(db: DB) {
  function routine(id: number): Routine | null {
    const row = db.getFirstSync<Omit<Routine, 'lists'>>('SELECT * FROM routines WHERE id = ?', id);
    if (!row) return null;
    const lists: Routine['lists'] = {};
    for (const { day, ...item } of db.getAllSync<Planned & { day: Day }>(`${planQuery} ORDER BY day, position`, id)) {
      (lists[day] ??= []).push(item);
    }
    return { ...row, lists };
  }

  function active() {
    return db.getFirstSync<SessionSummary>(`${sessionQuery} WHERE finished IS NULL`);
  }

  return {
    welcomeSeen: () => db.getFirstSync<{ welcome_seen: number }>(
      'SELECT welcome_seen FROM app_preferences WHERE id = 1',
    )?.welcome_seen === 1,
    completeWelcome() {
      db.runSync('UPDATE app_preferences SET welcome_seen = 1 WHERE id = 1');
    },
    profile: () => db.getFirstSync<Profile>('SELECT weight, height FROM profile WHERE id = 1')!,
    saveProfile({ weight, height }: Profile) {
      db.runSync('UPDATE profile SET weight = ?, height = ? WHERE id = 1', weight, height);
    },
    exercises: () => db.getAllSync<Exercise>('SELECT * FROM exercises ORDER BY name COLLATE NOCASE, id'),
    saveExercise(exercise: ExerciseInput, id?: number) {
      const fields = [exercise.name.trim(), exercise.muscle, exercise.equipment.trim(), exercise.instructions.trim()];
      if (fields.some(value => !value)) throw new Error('Completa los datos del ejercicio.');
      if (id !== undefined) {
        db.runSync('UPDATE exercises SET name = ?, muscle = ?, equipment = ?, instructions = ? WHERE id = ?', ...fields, id);
        return id;
      }
      return db.runSync('INSERT INTO exercises (name, muscle, equipment, instructions, custom) VALUES (?, ?, ?, ?, 1)', ...fields).lastInsertRowId;
    },
    routine,
    routines: () => db.getAllSync<{ id: number }>('SELECT id FROM routines ORDER BY id DESC').flatMap(({ id }) => routine(id) ?? []),
    deleteRoutine(id: number) {
      db.runSync('DELETE FROM routines WHERE id = ?', id);
    },
    saveRoutine(input: RoutineInput, id?: number) {
      const name = input.name.trim();
      if (!name) throw new Error('Escribe un nombre para la rutina.');
      let routineId = id;
      db.withTransactionSync(() => {
        if (routineId === undefined) {
          routineId = db.runSync('INSERT INTO routines (name, weekly) VALUES (?, ?)', name, input.weekly).lastInsertRowId;
        } else {
          const changed = db.runSync('UPDATE routines SET name = ?, weekly = ? WHERE id = ?', name, input.weekly, routineId);
          if (!changed.changes) throw new Error('La rutina ya no está disponible.');
          db.runSync('DELETE FROM plans WHERE routine_id = ?', routineId);
        }
        const buckets: readonly Day[] = input.weekly ? [1, 2, 3, 4, 5, 6, 7] : [0];
        for (const day of buckets) {
          input.lists[day]?.forEach((item, position) => {
            db.runSync(
              'INSERT INTO plans (routine_id, day, position, exercise_id, sets, reps) VALUES (?, ?, ?, ?, ?, ?)',
              routineId!, day, position, item.exerciseId, item.sets, item.reps);
          });
        }
      });
      return routineId!;
    },
    active,
    start(routineId: number, day: Day) {
      let sessionId: number | undefined;
      db.withTransactionSync(() => {
        const existing = active();
        if (existing) {
          sessionId = existing.id;
          return;
        }
        const sessionRoutine = db.getFirstSync<{ name: string; weekly: number }>('SELECT name, weekly FROM routines WHERE id = ?', routineId);
        const items = db.getAllSync<Planned>(`${planQuery} AND day = ? ORDER BY position`, routineId, day);
        if (!sessionRoutine || sessionRoutine.weekly !== Number(day !== 0) || !items.length) {
          throw new Error('Agrega ejercicios a esta lista antes de entrenar.');
        }
        sessionId = db.runSync('INSERT INTO sessions (routine, day, started) VALUES (?, ?, ?)',
          sessionRoutine.name, day, new Date().toISOString()).lastInsertRowId;
        for (const [position, item] of items.entries()) {
          const exerciseId = db.runSync(`INSERT INTO session_exercises
            (session_id, position, name, muscle, goalSets, goalReps) VALUES (?, ?, ?, ?, ?, ?)`,
            sessionId, position, item.name, item.muscle, item.sets, item.reps).lastInsertRowId;
          for (let number = 1; number <= item.sets; number++) {
            db.runSync('INSERT INTO session_sets (exercise_id, number) VALUES (?, ?)', exerciseId, number);
          }
        }
      });
      return sessionId!;
    },
    session(id: number): Session | null {
      const row = db.getFirstSync<SessionSummary>(`${sessionQuery} WHERE id = ?`, id);
      if (!row) return null;
      const items = db.getAllSync<Omit<SessionExercise, 'sets'>>(`
        SELECT id, name, muscle, goalSets, goalReps FROM session_exercises
        WHERE session_id = ? ORDER BY position`, id).map(exercise => ({
        ...exercise,
        sets: db.getAllSync<SetEntry>('SELECT number, reps, weight, noLoad FROM session_sets WHERE exercise_id = ? ORDER BY number', exercise.id),
      }));
      return { ...row, items };
    },
    workoutExercise(sessionId: number, exerciseId: number): WorkoutExercise | null {
      const exercise = db.getFirstSync<Omit<WorkoutExercise, 'sets'>>(`
        SELECT e.id, e.name, e.muscle, e.goalSets, e.goalReps
        FROM session_exercises e JOIN sessions s ON e.session_id = s.id
        WHERE e.id = ? AND s.id = ? AND s.finished IS NULL`, exerciseId, sessionId);
      if (!exercise) return null;
      const sets = db.getAllSync<WorkoutSet>(`
        SELECT number, reps, weight, noLoad, loadCleared FROM session_sets
        WHERE exercise_id = ? ORDER BY number`, exerciseId);
      return { ...exercise, sets };
    },
    saveSet(sessionId: number, exerciseId: number, set: SetEntry, loadCleared: 0 | 1 = 0) {
      return db.runSync(`UPDATE session_sets SET reps = ?, weight = ?, noLoad = ?, loadCleared = ?
        WHERE exercise_id = ? AND number = ? AND EXISTS (
          SELECT 1 FROM session_exercises e JOIN sessions s ON e.session_id = s.id
          WHERE e.id = session_sets.exercise_id AND s.id = ? AND s.finished IS NULL
        )`, set.reps, set.weight, set.noLoad, loadCleared, exerciseId, set.number, sessionId).changes;
    },
    finish(id: number) {
      db.runSync('UPDATE sessions SET finished = ? WHERE id = ? AND finished IS NULL', new Date().toISOString(), id);
    },
    historyOn(date: Date) {
      const [start, end] = localDayRange(date);
      return db.getAllSync<SessionSummary>(`${sessionQuery} WHERE finished IS NOT NULL
        AND started >= ? AND started < ? ORDER BY started DESC, id DESC`, start, end);
    },
    history: () => db.getAllSync<SessionSummary>(`${sessionQuery} WHERE finished IS NOT NULL ORDER BY started DESC, id DESC`),
  };
}
