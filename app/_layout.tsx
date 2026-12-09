import { useEffect, useState } from 'react';
import { DarkTheme, ThemeProvider } from 'expo-router/react-navigation';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider, type SQLiteDatabase } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Ionicons } from '@expo/vector-icons';
import { migrate } from '../src/store';
import { colors } from '../src/ui';
import { useStore } from '../src/database';
import { CompleteWelcome } from '../src/welcome';

export { ErrorBoundary } from 'expo-router';

void SplashScreen.preventAutoHideAsync();
export const unstable_settings = { initialRouteName: '(tabs)' };

const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: colors.bg, card: colors.bg, text: colors.text, primary: colors.mint, border: colors.border },
};

async function initializeDatabase(db: SQLiteDatabase) {
  migrate(db);
}

function Navigator() {
  const store = useStore();
  const [welcomeSeen, setWelcomeSeen] = useState(() => store.welcomeSeen());
  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);

  function completeWelcome() {
    store.completeWelcome();
    setWelcomeSeen(true);
  }

  return <CompleteWelcome.Provider value={completeWelcome}>
    <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal', headerBackTitle: 'Atrás', headerTintColor: colors.mint, headerShadowVisible: false }}>
      <Stack.Protected guard={!welcomeSeen}>
        <Stack.Screen name="bienvenida" options={{ headerShown: false, gestureEnabled: false }} />
      </Stack.Protected>
      <Stack.Protected guard={welcomeSeen}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Rutinas' }} />
        <Stack.Screen name="guia" options={{ headerShown: false }} />
        <Stack.Screen name="routine/[id]" options={{ title: 'Editar rutina' }} />
        <Stack.Screen name="exercises" options={{ title: 'Catálogo' }} />
        <Stack.Screen name="workout" options={{ title: 'Entrenamiento' }} />
        <Stack.Screen name="workout/exercise/[id]" options={{ title: 'Registrar series' }} />
        <Stack.Screen name="history/[id]" options={{ title: 'Detalle de sesión' }} />
      </Stack.Protected>
    </Stack>
  </CompleteWelcome.Provider>;
}

export default function Root() {
  const [loaded, fontError] = useFonts(Ionicons.font);
  if (fontError) throw fontError;
  if (!loaded) return null;
  return <ThemeProvider value={theme}>
    <StatusBar style="light" />
    <SQLiteProvider databaseName="kafka-gym.db" onInit={initializeDatabase}>
      <Navigator />
    </SQLiteProvider>
  </ThemeProvider>;
}
