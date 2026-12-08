import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useStore } from '../../src/database';
import type { SessionSummary } from '../../src/model';
import { SessionCard } from '../../src/routine-ui';
import { Empty, Heading, Page } from '../../src/ui';

export default function HistoryScreen() {
  const store = useStore();
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  useFocusEffect(useCallback(() => { setSessions(store.history()); }, [store]));

  return <Page>
    <Heading title="Historial" subtitle="Tus entrenamientos finalizados, del más reciente al más antiguo." />
    {!sessions.length && <Empty icon="calendar-outline" title="Todavía no hay sesiones" body="Aquí aparecerán tus entrenamientos finalizados." />}
    {sessions.map(session => <SessionCard key={session.id} session={session} />)}
  </Page>;
}
