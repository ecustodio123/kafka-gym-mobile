// Hallmark: dark training log with a mint action accent and compact exercise rows.
// Large controls and consistent numeric columns keep the session usable between sets.
import type { ComponentProps, ComponentRef, ReactNode, Ref } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

export const colors = {
  bg: '#101311',
  panel: '#191E1B',
  raised: '#222924',
  border: '#343E37',
  mint: '#B5F6CE',
  mintDeep: '#213D2C',
  text: '#F2F6F0',
  muted: '#AAB8AD',
  quiet: '#8B9C90',
  danger: '#FFB9AE',
};

export type IconName = ComponentProps<typeof Ionicons>['name'];
export function Icon({ name, color = colors.mint, size = 22 }: { name: IconName; color?: string; size?: number }) {
  return <Ionicons name={name} color={color} size={size} accessible={false}
    accessibilityElementsHidden importantForAccessibility="no" />;
}

export function Page({ children, footer, scrollRef }: {
  children: ReactNode; footer?: ReactNode; scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
}) {
  return (
    <KeyboardAvoidingView style={s.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView ref={scrollRef} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={s.pageInner}>
        {children}
      </ScrollView>
      {footer && <View style={s.footer}>{footer}</View>}
    </KeyboardAvoidingView>
  );
}

export function Heading({ title, subtitle }: { title: string; subtitle?: string }) {
  return <View style={s.heading}>
    <Text accessibilityRole="header" style={s.title}>{title}</Text>
    {subtitle && <Text style={s.muted}>{subtitle}</Text>}
  </View>;
}

export function Button({ label, onPress, icon, secondary = false, disabled = false }: {
  label: string; onPress: () => void; icon?: IconName; secondary?: boolean; disabled?: boolean;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [s.button, secondary && s.secondary, pressed && s.pressed, disabled && s.disabled]}>
    {icon && <Icon name={icon} size={19} color={secondary ? colors.mint : colors.bg} />}
    <Text style={[s.buttonText, secondary && s.secondaryText]}>{label}</Text>
  </Pressable>;
}

export function IconButton({ label, icon, onPress, disabled = false, expanded }: {
  label: string; icon: IconName; onPress: () => void; disabled?: boolean; expanded?: boolean;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled, expanded }}
    disabled={disabled} onPress={onPress}
    style={({ pressed }) => [s.iconButton, pressed && s.pressed, disabled && s.disabled]}>
    <Icon name={icon} size={20} />
  </Pressable>;
}

export function Chip({ label, selected, onPress, accessibilityLabel, style, marked = false }: {
  label: string; selected: boolean; onPress: () => void; accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>; marked?: boolean;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label}
    accessibilityState={{ selected }} onPress={onPress}
    style={({ pressed }) => [s.chip, style, selected && s.chipSelected, pressed && s.pressed]}>
    <Text style={[s.chipText, selected && s.secondaryText]}>{label}</Text>
    {marked && <View style={s.chipDot} />}
  </Pressable>;
}

export function Field({ label, style, invalid, ...props }: ComponentProps<typeof TextInput> & { label: string; invalid?: boolean }) {
  return <View style={[s.field, style]}>
    <Text style={s.label}>{label}</Text>
    <TextInput accessibilityLabel={label} placeholderTextColor={colors.quiet} selectionColor={colors.mint}
      keyboardAppearance="dark" autoCorrect={false}
      {...props}
      style={[s.input, props.multiline && s.multiline, invalid && s.invalid, props.editable === false && s.disabled]} />
  </View>;
}

export function Empty({ icon, title, body }: { icon: IconName; title: string; body?: string }) {
  return <View style={[s.panel, s.empty]}>
    <Icon name={icon} size={28} />
    <Text style={s.h3}>{title}</Text>
    {body && <Text style={[s.muted, s.center]}>{body}</Text>}
  </View>;
}

export function ErrorText({ message }: { message: string }) {
  return message ? <Text accessibilityRole="alert" style={s.error}>{message}</Text> : null;
}

export function errorMessage(error: unknown) {
  return error instanceof Error && !error.message.includes('SQLite')
    ? error.message
    : 'No pudimos guardar los cambios. Vuelve a intentarlo.';
}

export const pagePadding = 20;

export const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  pageInner: { width: '100%', maxWidth: 650, alignSelf: 'center', paddingHorizontal: pagePadding, paddingTop: 18, paddingBottom: 32, gap: 18 },
  footer: { width: '100%', maxWidth: 650, alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 10,
    borderTopWidth: 1, borderTopColor: colors.border },
  heading: { gap: 7 },
  title: { color: colors.text, fontSize: 38, fontWeight: '800', letterSpacing: -1.8 },
  h2: { color: colors.text, fontSize: 25, fontWeight: '800', letterSpacing: -0.55 },
  h3: { color: colors.text, fontSize: 18, fontWeight: '700' },
  text: { color: colors.text, fontSize: 16, lineHeight: 23 },
  muted: { color: colors.muted, fontSize: 15, lineHeight: 21 },
  small: { color: colors.muted, fontSize: 13, lineHeight: 18 },
  mint: { color: colors.mint, fontWeight: '700' },
  panel: { padding: 16, gap: 14, backgroundColor: colors.panel, borderRadius: 18, borderWidth: 1, borderColor: colors.border },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  stack: { gap: 12 },
  grow: { flex: 1, minWidth: 0 },
  button: { minHeight: 52, paddingHorizontal: 15, paddingVertical: 10, borderRadius: 12, backgroundColor: colors.mint,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  secondary: { backgroundColor: colors.raised, borderWidth: 1, borderColor: colors.border },
  buttonText: { color: colors.bg, fontSize: 16, fontWeight: '800', textAlign: 'center', flexShrink: 1 },
  secondaryText: { color: colors.mint },
  pressed: { opacity: 0.68 },
  disabled: { opacity: 0.42 },
  iconButton: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 10,
    backgroundColor: colors.raised },
  chip: { minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'center', borderRadius: 11, paddingHorizontal: 10,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.panel },
  chipSelected: { backgroundColor: colors.mintDeep, borderColor: colors.mint },
  chipDot: { position: 'absolute', bottom: 6, width: 4, height: 4, borderRadius: 2, backgroundColor: colors.mint },
  chipText: { color: colors.muted, fontSize: 14, fontWeight: '700' },
  field: { gap: 7 },
  label: { color: colors.muted, fontSize: 14, fontWeight: '700' },
  input: { minHeight: 50, color: colors.text, fontSize: 17, paddingHorizontal: 12, paddingVertical: 10,
    backgroundColor: colors.bg, borderColor: colors.border, borderWidth: 1, borderRadius: 11 },
  multiline: { minHeight: 96, textAlignVertical: 'top' },
  invalid: { borderColor: colors.danger },
  error: { color: colors.danger, fontSize: 15, lineHeight: 21 },
  center: { textAlign: 'center' },
  empty: { alignItems: 'center', paddingVertical: 27, gap: 8 },
  rule: { borderTopColor: colors.border, borderTopWidth: 1, paddingTop: 12 },
});
