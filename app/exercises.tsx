import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../src/database';
import { Catalog, ExerciseForm, ExerciseModal } from '../src/exercises';
import type { Exercise } from '../src/model';
import { Button, Heading, Page, s } from '../src/ui';

export default function ExercisesScreen() {
  const store = useStore();
  const [items, setItems] = useState<Exercise[]>([]);
  const [editing, setEditing] = useState<Exercise | 'new' | null>(null);
  useFocusEffect(useCallback(() => { setItems(store.exercises()); }, [store]));

  return <>
    <SafeAreaView edges={['bottom']} style={s.page}>
      <Catalog items={items} edit={setEditing} header={<>
        <Heading title="Ejercicios" subtitle="Consulta la técnica o agrega un ejercicio propio." />
        <Button label="Nuevo ejercicio" icon="add" onPress={() => setEditing('new')} secondary />
      </>} />
    </SafeAreaView>
    {editing !== null && <ExerciseModal onClose={() => setEditing(null)}>
      <Page>
        <ExerciseForm exercise={editing === 'new' ? undefined : editing} close={() => setEditing(null)}
          onSaved={() => { setItems(store.exercises()); setEditing(null); }} />
      </Page>
    </ExerciseModal>}
  </>;
}
