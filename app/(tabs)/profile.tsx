import { useCallback, useState } from 'react';
import { Keyboard, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { profileBmi } from '../../src/bmi';
import { useStore } from '../../src/database';
import { decimal, numericText } from '../../src/model';
import type { Profile } from '../../src/model';
import { Button, colors, errorMessage, ErrorText, Field, Heading, Icon, Page, s } from '../../src/ui';

export default function ProfileScreen() {
  const store = useStore();
  const [profile, setProfile] = useState<Profile>({ weight: null, height: null });
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [message, setMessage] = useState('');
  const [saved, setSaved] = useState(false);
  const bmi = profileBmi(profile);

  useFocusEffect(useCallback(() => {
    const current = store.profile();
    setProfile(current);
    setWeight(numericText(current.weight));
    setHeight(numericText(current.height));
    setSaved(false);
    setMessage('');
  }, [store]));

  function save() {
    const nextWeight = decimal(weight);
    const nextHeight = decimal(height);
    if (nextWeight === undefined || nextHeight === undefined || nextWeight === 0 || nextHeight === 0) {
      setMessage('Introduce valores mayores que cero o deja el campo vacío.');
      return;
    }
    const next = { weight: nextWeight, height: nextHeight };
    try {
      store.saveProfile(next);
      setProfile(next);
      setMessage('');
      setSaved(true);
      Keyboard.dismiss();
    } catch (failure) {
      setMessage(errorMessage(failure));
    }
  }

  return <Page>
    <Heading title="Mi perfil" subtitle="Tus medidas actuales." />
    <View style={[s.row, styles.measurements]}>
      <View style={[s.panel, s.grow]}>
        <Icon name="scale-outline" />
        <Text style={s.small}>Peso corporal</Text>
        <Text style={styles.measure}>{profile.weight === null ? '—' : `${numericText(profile.weight)} kg`}</Text>
      </View>
      <View style={[s.panel, s.grow]}>
        <Icon name="resize-outline" />
        <Text style={s.small}>Altura</Text>
        <Text style={styles.measure}>{profile.height === null ? '—' : `${numericText(profile.height)} cm`}</Text>
      </View>
    </View>
    <View style={s.panel}>
      <View style={s.between}>
        <Text accessibilityRole="header" style={[s.h3, s.grow]}>Índice de masa corporal (IMC)</Text>
        <Icon name="pulse-outline" />
      </View>
      {bmi ? <>
        <View style={s.row}>
          <Text style={styles.measure}>{bmi.display}</Text>
          <Text style={s.small}>kg/m²</Text>
        </View>
        <Text style={[s.label, s.mint]}>{bmi.label}</Text>
        <Text style={s.text}>{bmi.message}</Text>
        <Text style={s.small}>Referencia orientativa para personas de 20 años o más.</Text>
      </> : <Text style={s.muted}>Guarda tu peso y tu talla para calcular el IMC.</Text>}
    </View>
    <View style={s.panel}>
      <Text accessibilityRole="header" style={s.h3}>Editar medidas</Text>
      <Field label="Peso corporal (kg)" value={weight} onChangeText={value => { setWeight(value); setSaved(false); }}
        inputMode="decimal" placeholder="Opcional" maxLength={10} />
      <Field label="Altura (cm)" value={height} onChangeText={value => { setHeight(value); setSaved(false); }}
        inputMode="decimal" placeholder="Opcional" maxLength={10} />
      <ErrorText message={message} />
      {saved && <Text accessibilityLiveRegion="polite" style={[s.text, s.mint]}>Medidas guardadas.</Text>}
      <Button label="Guardar perfil" icon="checkmark" onPress={save} />
    </View>
    <View style={s.row}><Icon color={colors.muted} size={18} name="phone-portrait-outline" />
      <Text style={[s.small, s.grow]}>Tus datos se guardan en este dispositivo.</Text></View>
  </Page>;
}

const styles = StyleSheet.create({
  measurements: { alignItems: 'stretch' },
  measure: { color: colors.mint, fontSize: 26, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
