import { Image, StyleSheet, Text, View } from 'react-native';
import { Tabs } from 'expo-router';
import { colors, Icon } from '../../src/ui';
import type { IconName } from '../../src/ui';

const tabs: { name: string; title: string; icon: IconName; active: IconName }[] = [
  { name: 'index', title: 'Rutinas', icon: 'grid-outline', active: 'grid' },
  { name: 'plan', title: 'Mi rutina', icon: 'clipboard-outline', active: 'clipboard' },
  { name: 'history', title: 'Historial', icon: 'calendar-outline', active: 'calendar' },
  { name: 'profile', title: 'Perfil', icon: 'person-outline', active: 'person' },
];

function BrandTitle() {
  return <View accessible accessibilityRole="header" accessibilityLabel="Kafka Gym" style={styles.brand}>
    <View style={styles.wordmarkFrame}>
      <Image accessible={false} source={require('../../assets/kafka-wordmark.png')} style={styles.wordmark} />
    </View>
    <Text style={styles.gym}>Gym</Text>
  </View>;
}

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
      tabBarIcon: ({ focused, color }) => <Icon name={focused ? tab.active : tab.icon} color={color} />,
    }} />)}
  </Tabs>;
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  wordmarkFrame: {
    width: 100,
    height: 34,
    borderRadius: 8,
    backgroundColor: colors.text,
    overflow: 'hidden',
  },
  // The source has transparent padding around the wordmark.
  wordmark: { position: 'absolute', width: 122.4, height: 85.7, left: -11.7, top: -26.3 },
  gym: { color: colors.text, fontSize: 19, fontWeight: '800' },
});
