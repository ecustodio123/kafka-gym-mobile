import { useCallback, useState } from 'react';
import { Keyboard, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { profileBmi } from '../../src/bmi';
import { useStore } from '../../src/database';
import { decimal, numericText } from '../../src/model';
import type { Profile } from '../../src/model';
import { Button, colors, errorMessage, ErrorText, Field, Heading, Icon, Page, s } from '../../src/ui';
import type { IconName } from '../../src/ui';

function Measurement({ label, value, unit, icon, inline }: {
  label: string; value: number | null; unit: 'kg' | 'cm'; icon: IconName; inline: boolean;
}) {
  return <View style={[styles.metric, inline && s.grow]}>
    <View style={styles.metricLabel}>
      <Icon name={icon} size={16} />
      <Text style={[s.small, s.grow]}>{label}</Text>
    </View>
    <Text style={styles.measure}>{value === null ? '—' : `${numericText(value)} ${unit}`}</Text>
  </View>;
}

export default function ProfileScreen() {
  const store = useStore();
  const { width, fontScale } = useWindowDimensions();
  const inline = width >= 360 && fontScale <= 1.25;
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
    <View style={styles.content}>
      <Heading title="Mi perfil" />
      <View style={[s.panel, styles.measurements, inline && styles.inline]}>
        <Measurement label="Peso corporal" value={profile.weight} unit="kg" icon="scale-outline" inline={inline} />
        <View style={inline ? styles.verticalDivider : styles.horizontalDivider} />
        <Measurement label="Altura" value={profile.height} unit="cm" icon="resize-outline" inline={inline} />
      </View>

      <View style={[s.panel, styles.bmiPanel]}>
        <View style={s.between}>
          <Text accessibilityRole="header" style={[s.h3, s.grow]}>Índice de masa corporal (IMC)</Text>
          <View style={styles.bmiIcon}><Icon name="pulse-outline" size={22} /></View>
        </View>
        {bmi ? <>
          <View style={styles.bmiResult}>
            <Text style={styles.bmiNumber}>{bmi.display}</Text>
            <Text style={s.small}>kg/m²</Text>
          </View>
          <View style={styles.bmiBadge}>
            <Text style={[s.label, s.mint]}>{bmi.label}</Text>
          </View>
          <View style={styles.bmiNotes}>
            <Text style={s.text}>{bmi.message}</Text>
            <Text style={s.small}>Referencia orientativa para personas de 20 años o más.</Text>
          </View>
        </> : <Text style={s.muted}>Guarda tu peso y tu talla para calcular el IMC.</Text>}
      </View>

      <View style={[s.panel, styles.form]}>
        <View style={[s.wrap, styles.formHeading]}>
          <Text accessibilityRole="header" style={s.h3}>Editar medidas</Text>
          {saved && <View style={styles.saved}>
            <Icon name="checkmark-circle-outline" size={16} />
            <Text accessibilityLiveRegion="polite" style={[s.small, s.mint]}>Medidas guardadas.</Text>
          </View>}
        </View>
        <View style={[styles.fields, inline && styles.inline]}>
          <Field label="Peso corporal (kg)" style={inline ? s.grow : undefined} value={weight}
            onChangeText={value => { setWeight(value); setSaved(false); setMessage(''); }}
            inputMode="decimal" placeholder="Opcional" maxLength={10} />
          <Field label="Altura (cm)" style={inline ? s.grow : undefined} value={height}
            onChangeText={value => { setHeight(value); setSaved(false); setMessage(''); }}
            inputMode="decimal" placeholder="Opcional" maxLength={10} />
        </View>
        <ErrorText message={message} />
        <Button label="Guardar perfil" icon="checkmark" onPress={save} />
      </View>
      <Button label="Volver a ver la guía" icon="help-circle-outline" secondary onPress={() => router.push('/guia')} />
      <View style={s.row}>
        <Icon color={colors.muted} size={17} name="phone-portrait-outline" />
        <Text style={[s.small, s.grow]}>Tus datos se guardan en este dispositivo.</Text>
      </View>
    </View>
  </Page>;
}

const styles = StyleSheet.create({
  content: { gap: 12 },
  inline: { flexDirection: 'row', alignItems: 'stretch' },
  measurements: { padding: 14, gap: 14 },
  metric: { gap: 5 },
  metricLabel: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  measure: { color: colors.text, fontSize: 24, fontWeight: '800', fontVariant: ['tabular-nums'] },
  verticalDivider: { width: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  horizontalDivider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  bmiPanel: { gap: 8 },
  bmiIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.mintDeep,
    borderRadius: 12,
  },
  bmiResult: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 8 },
  bmiNumber: {
    color: colors.mint,
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: -1.5,
    fontVariant: ['tabular-nums'],
  },
  bmiBadge: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: colors.mintDeep,
  },
  bmiNotes: { marginTop: 4, gap: 6 },
  form: { gap: 12 },
  formHeading: { justifyContent: 'space-between' },
  fields: { gap: 10 },
  saved: { flexDirection: 'row', alignItems: 'center', flexShrink: 1, gap: 5 },
});
