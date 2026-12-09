import type { WorkoutSet } from './model.ts';

export function suggestedLoad(sets: readonly WorkoutSet[], index: number): Pick<WorkoutSet, 'weight' | 'noLoad'> | null {
  const current = sets[index];
  if (current.reps !== null || current.weight !== null || current.noLoad || current.loadCleared) return null;

  for (let earlier = index - 1; earlier >= 0; earlier--) {
    const { weight, noLoad } = sets[earlier];
    if (weight !== null || noLoad) return { weight, noLoad };
  }
  return null;
}
