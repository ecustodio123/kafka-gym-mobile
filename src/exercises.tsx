import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Keyboard, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from './database';
import { catalogPage, groups } from './model';
import type { Exercise, ExerciseInput, Group } from './model';
import { Button, Chip, Empty, ErrorText, errorMessage, Field, Heading, IconButton, Page, s } from './ui';

export function Catalog({ items, selected, select, edit, header, action }: {
  items: Exercise[];
  selected?: Set<number>;
  select?: (exercise: Exercise) => void;
  edit?: (exercise: Exercise) => void;
  header: ReactNode;
  action?: ReactNode;
}) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<Group | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [requestedPage, setRequestedPage] = useState(0);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const page = catalogPage(items, query, group, requestedPage);

  if (requestedPage !== page.index) setRequestedPage(page.index);

  function changePage(index: number) {
    Keyboard.dismiss();
    setRequestedPage(index);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }

  const footer = (page.pageCount > 1 || action) && <View style={s.stack}>
    {page.pageCount > 1 && <View style={s.between}>
      <IconButton label="Página anterior" icon="chevron-back"
        disabled={page.index === 0} onPress={() => changePage(page.index - 1)} />
      <Text accessibilityLiveRegion="polite" style={[s.label, s.grow, s.center]}>
        Página {page.index + 1} de {page.pageCount}
      </Text>
      <IconButton label="Página siguiente" icon="chevron-forward"
        disabled={page.index + 1 === page.pageCount} onPress={() => changePage(page.index + 1)} />
    </View>}
    {action}
  </View>;

  return <Page scrollRef={scroll} footer={footer}>
    {header}
    <Field label="Buscar ejercicios" placeholder="Nombre, grupo o equipo" value={query} onChangeText={value => { setQuery(value); setRequestedPage(0); }}
      autoCapitalize="none" returnKeyType="search" />
    <View style={s.wrap}>
      <Chip label="Todos" selected={!group} onPress={() => { setGroup(null); setRequestedPage(0); }} />
      {groups.map(value => <Chip key={value} label={value} selected={group === value}
        onPress={() => { setGroup(current => current === value ? null : value); setRequestedPage(0); }} />)}
    </View>
    {!page.items.length && <Empty icon="search-outline" title="Sin coincidencias" body="Prueba con otro término o grupo muscular." />}
    {page.items.map(exercise => {
      const checked = selected?.has(exercise.id) ?? false;
      const detailed = expanded === exercise.id;
      return <View style={s.panel} key={exercise.id}>
        <View style={s.between}>
          <Pressable style={s.grow} onPress={() => select ? select(exercise) : setExpanded(detailed ? null : exercise.id)}
            accessibilityRole={select ? 'checkbox' : 'button'} accessibilityLabel={exercise.name}
            accessibilityState={select ? { checked } : { expanded: detailed }}>
            <Text style={s.h3}>{exercise.name}</Text>
            <Text style={s.small}>{exercise.muscle} / {exercise.equipment}</Text>
          </Pressable>
          {select
            ? <IconButton icon={checked ? 'checkbox-outline' : 'square-outline'}
                label={`${checked ? 'Quitar' : 'Seleccionar'} ${exercise.name}`} onPress={() => select(exercise)} />
            : <IconButton icon={detailed ? 'chevron-up' : 'chevron-down'}
                label={`${detailed ? 'Ocultar' : 'Ver'} instrucciones de ${exercise.name}`} onPress={() => setExpanded(detailed ? null : exercise.id)} />}
        </View>
        {detailed && <>
          <Text style={[s.text, s.rule]}>{exercise.instructions}</Text>
          {edit && <Button label="Editar ejercicio" icon="create-outline" onPress={() => edit(exercise)} secondary />}
        </>}
      </View>;
    })}
  </Page>;
}

export function ExerciseForm({ exercise, close, onSaved }: {
  exercise?: Exercise; close: () => void; onSaved: (exercise: Exercise) => void;
}) {
  const store = useStore();
  const [draft, setDraft] = useState<ExerciseInput>(exercise ?? { name: '', muscle: 'Pecho', equipment: '', instructions: '' });
  const [error, setError] = useState('');
  function save() {
    try {
      const id = store.saveExercise(draft, exercise?.id);
      const saved = store.exercises().find(item => item.id === id);
      if (saved) onSaved(saved);
    } catch (failure) {
      setError(errorMessage(failure));
    }
  }

  return <>
    <View style={s.between}>
      <View style={s.grow}><Heading title={exercise ? 'Editar ejercicio' : 'Nuevo ejercicio'} /></View>
      <IconButton label="Cerrar formulario" icon="close" onPress={close} />
    </View>
    <Field label="Nombre del ejercicio" value={draft.name} onChangeText={name => setDraft(value => ({ ...value, name }))} maxLength={90} />
    <View style={s.stack}>
      <Text style={s.label}>Grupo muscular</Text>
      <View style={s.wrap}>{groups.map(muscle => <Chip key={muscle} label={muscle}
        selected={muscle === draft.muscle} onPress={() => setDraft(value => ({ ...value, muscle }))} />)}</View>
    </View>
    <Field label="Equipamiento" value={draft.equipment} onChangeText={equipment => setDraft(value => ({ ...value, equipment }))} maxLength={90} />
    <Field label="Instrucciones" value={draft.instructions} onChangeText={instructions => setDraft(value => ({ ...value, instructions }))}
      maxLength={500} multiline />
    <ErrorText message={error} />
    <Button label="Guardar ejercicio" icon="checkmark" onPress={save} />
  </>;
}

export function ExerciseModal({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return <Modal animationType="none" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
    <SafeAreaProvider>
      <SafeAreaView style={s.page}>{children}</SafeAreaView>
    </SafeAreaProvider>
  </Modal>;
}

export function CatalogPicker({ exercises, existing, onClose, onAdd }: {
  exercises: Exercise[]; existing: number[]; onClose: () => void; onAdd: (items: Exercise[]) => void;
}) {
  const [catalog, setCatalog] = useState(exercises);
  const [selected, setSelected] = useState<Exercise[]>([]);
  const [creating, setCreating] = useState(false);

  function toggle(item: Exercise) {
    setSelected(current => current.some(exercise => exercise.id === item.id)
      ? current.filter(exercise => exercise.id !== item.id) : [...current, item]);
  }

  return <ExerciseModal onClose={() => creating ? setCreating(false) : onClose()}>
    {creating ? <Page><ExerciseForm close={() => setCreating(false)} onSaved={item => {
      setCatalog(current => [item, ...current]);
      toggle(item);
      setCreating(false);
    }} /></Page> : <Catalog
      items={catalog.filter(item => !existing.includes(item.id))}
      selected={new Set(selected.map(item => item.id))}
      select={toggle}
      header={<>
        <View style={s.between}>
          <View style={s.grow}><Heading title="Elegir ejercicios" /></View>
          <IconButton label="Cerrar selección" icon="close" onPress={onClose} />
        </View>
        <Button label="Crear ejercicio" icon="add" secondary onPress={() => setCreating(true)} />
      </>}
      action={<Button label={selected.length ? `Agregar ${selected.length} ${selected.length === 1 ? 'ejercicio' : 'ejercicios'}` : 'Agregar selección'}
        icon="checkmark" disabled={!selected.length} onPress={() => onAdd(selected)} />} />}
  </ExerciseModal>;
}
