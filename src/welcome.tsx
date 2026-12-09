import { createContext, useEffect, useRef, useState } from 'react';
import type { ComponentRef } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import type { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandTitle } from './brand-title';
import { Button, colors, errorMessage, ErrorText, Heading, Icon, IconButton, Page, s } from './ui';
import type { IconName } from './ui';

export const CompleteWelcome = createContext<(() => void) | null>(null);

const steps = [
  {
    title: 'Bienvenido a\nKafka Gym',
    description: 'Elige tus ejercicios en Mi rutina, fija tus metas y organízalos por día o en una rutina libre.',
    icon: 'calendar-outline',
    previewTitle: 'Tu rutina del miércoles',
    rows: [
      ['Press de banca', '3 × 12'],
      ['Remo con mancuerna', '3 × 10'],
    ],
  },
  {
    title: 'Registra tus series',
    description: 'Desde Rutinas, inicia el entrenamiento y toca un ejercicio. Registra las repeticiones y la carga de cada serie. Si sales, podrás retomar donde quedaste.',
    icon: 'barbell-outline',
    previewTitle: 'Press de banca · Serie 1 de 3',
    rows: [
      ['Repeticiones', '12'],
      ['Carga', '20 kg'],
    ],
  },
  {
    title: 'Revisa tu progreso',
    description: 'En Historial puedes volver a tus sesiones y ver qué registraste. En Perfil puedes guardar tu peso y altura para consultar tu IMC.',
    icon: 'time-outline',
    previewTitle: 'Historial · Entrenamiento terminado',
    rows: [
      ['Press de banca', '12 × 20 kg'],
      ['Remo con mancuerna', '10 × 12 kg'],
    ],
  },
] satisfies { title: string; description: string; icon: IconName; previewTitle: string; rows: [string, string][] }[];

function ProgressSegment({ filled, reduceMotion }: { filled: boolean; reduceMotion: boolean }) {
  const fill = useRef(new Animated.Value(filled ? 1 : 0)).current;
  useEffect(() => {
    if (reduceMotion) {
      fill.setValue(filled ? 1 : 0);
      return;
    }
    const transition = Animated.timing(fill, {
      toValue: filled ? 1 : 0, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: true,
    });
    transition.start();
    return () => transition.stop();
  }, [fill, filled, reduceMotion]);

  return <View style={styles.segment}>
    <Animated.View style={[styles.filled, { transform: [{ scaleX: fill }] }]} />
  </View>;
}

export function Welcome({ onFinish, replay = false }: { onFinish: () => void; replay?: boolean }) {
  const [index, setIndex] = useState(0);
  const [error, setError] = useState('');
  const [reduceMotion, setReduceMotion] = useState(true);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const slide = useRef(new Animated.Value(0)).current;
  const step = steps[index]!;
  const last = index === steps.length - 1;

  useEffect(() => {
    let active = true;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    void AccessibilityInfo.isReduceMotionEnabled().then(enabled => {
      if (active) setReduceMotion(enabled);
    }, () => undefined);
    return () => {
      active = false;
      subscription.remove();
      slide.stopAnimation();
    };
  }, [slide]);

  useEffect(() => {
    if (reduceMotion) slide.setValue(0);
  }, [reduceMotion, slide]);

  function move(direction: -1 | 1) {
    const next = index + direction;
    if (next < 0 || next >= steps.length) return;
    scroll.current?.scrollTo({ y: 0, animated: false });
    setIndex(next);
    if (!reduceMotion) {
      slide.setValue(direction);
      Animated.timing(slide, {
        toValue: 0, duration: 280, easing: Easing.out(Easing.cubic), useNativeDriver: true,
      }).start();
    }
  }

  function finish() {
    try {
      onFinish();
    } catch (failure) {
      setError(errorMessage(failure));
    }
  }

  return <SafeAreaView style={s.page}>
    <Page scrollRef={scroll} footer={<View style={s.heading}>
      <ErrorText message={error} />
      <View style={s.row}>
        {index > 0 && <IconButton label="Paso anterior" icon="arrow-back" onPress={() => move(-1)} />}
        <View style={s.grow}>
          <Button label={last ? (replay ? 'Listo' : 'Empezar') : index === 0 ? 'Ver cómo funciona' : 'Siguiente'}
            icon={last ? 'checkmark' : 'arrow-forward'} onPress={last ? finish : () => move(1)} />
        </View>
      </View>
    </View>}>
      <BrandTitle />
      <View style={s.heading}>
        <View style={s.between}>
          <Text style={s.small} accessibilityLiveRegion="polite">Paso {index + 1} de {steps.length}</Text>
          <Pressable accessibilityRole="button" onPress={finish}
            style={({ pressed }) => [styles.skip, pressed && s.pressed]}>
            <Text style={[s.small, s.mint]}>{replay ? 'Cerrar guía' : 'Omitir'}</Text>
          </Pressable>
        </View>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.progress}>
          {steps.map((item, position) => <ProgressSegment key={item.title} filled={position <= index} reduceMotion={reduceMotion} />)}
        </View>
      </View>
      <Animated.View style={[s.stack, {
        opacity: slide.interpolate({ inputRange: [-1, 0, 1], outputRange: [0, 1, 0] }),
        transform: [{ translateX: slide.interpolate({ inputRange: [-1, 1], outputRange: [-24, 24] }) }],
      }]}>
        <Heading title={step.title} subtitle={step.description} />
        <View style={[s.panel, styles.preview]}>
          <View style={styles.previewIcon}><Icon name={step.icon} size={27} /></View>
          <View style={s.heading}>
            <Text style={[s.small, s.mint]}>Ejemplo</Text>
            <Text style={s.h3}>{step.previewTitle}</Text>
          </View>
          <View style={styles.rows}>
            {step.rows.map(([label, value]) => <View key={label} style={[s.between, styles.previewRow]}>
              <Text style={[s.text, s.grow]}>{label}</Text>
              <Text style={[s.small, styles.previewValue]}>{value}</Text>
            </View>)}
          </View>
        </View>
        {last && <View style={s.row}>
          <Icon name="phone-portrait-outline" size={17} />
          <Text style={[s.small, s.grow]}>Tus datos se guardan en este dispositivo.</Text>
        </View>}
      </Animated.View>
    </Page>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  skip: { minHeight: 44, paddingHorizontal: 8, justifyContent: 'center', flexShrink: 1 },
  progress: { flexDirection: 'row', gap: 6 },
  segment: { flex: 1, height: 4, borderRadius: 2, overflow: 'hidden', backgroundColor: colors.border },
  filled: { flex: 1, backgroundColor: colors.mint, transformOrigin: 'left' },
  preview: { backgroundColor: colors.mintDeep },
  previewIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: colors.bg,
    alignItems: 'center', justifyContent: 'center' },
  rows: { borderRadius: 12, backgroundColor: colors.panel, paddingHorizontal: 12 },
  previewRow: { minHeight: 44, paddingVertical: 8 },
  previewValue: { flexShrink: 1, textAlign: 'right', fontVariant: ['tabular-nums'] },
});
