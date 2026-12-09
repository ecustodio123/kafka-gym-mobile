import { Tabs } from 'expo-router';
import { BrandTitle } from '../../src/brand-title';
import { colors, Icon } from '../../src/ui';
import type { IconName } from '../../src/ui';

const tabs: { name: string; title: string; icon: IconName; active: IconName }[] = [
  { name: 'index', title: 'Rutinas', icon: 'grid-outline', active: 'grid' },
  { name: 'plan', title: 'Mi rutina', icon: 'clipboard-outline', active: 'clipboard' },
  { name: 'history', title: 'Historial', icon: 'calendar-outline', active: 'calendar' },
  { name: 'profile', title: 'Perfil', icon: 'person-outline', active: 'person' },
];

export default function TabLayout() {
  return <Tabs screenOptions={{
    headerTitle: () => <BrandTitle />,
    headerShadowVisible: false,
    tabBarStyle: { backgroundColor: colors.panel, borderTopColor: colors.border },
    tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
    tabBarActiveTintColor: colors.mint,
    tabBarInactiveTintColor: colors.muted,
    tabBarHideOnKeyboard: true,
  }}>
    {tabs.map(tab => <Tabs.Screen key={tab.name} name={tab.name} options={{
      title: tab.title,
      tabBarIcon: ({ focused }) => <Icon name={focused ? tab.active : tab.icon} color={focused ? colors.mint : colors.muted} />,
    }} />)}
  </Tabs>;
}
