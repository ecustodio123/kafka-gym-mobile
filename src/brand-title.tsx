import { Image, StyleSheet, View } from 'react-native';

export function BrandTitle() {
  return <View accessible accessibilityRole="header" accessibilityLabel="Kafka Gym">
    <Image accessible={false} source={require('../assets/kafka-gym-logo.png')} style={styles.logo} resizeMode="contain" />
  </View>;
}

const styles = StyleSheet.create({
  logo: { width: 170, height: 35 },
});
