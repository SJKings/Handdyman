import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle, type StyleProp } from 'react-native';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { ICONS, type CatalogService } from '@handdyman/shared';
import { C } from '../lib/theme';

/** Stroke icon from the shared 24×24 path set */
export function Icon({ d, size = 22, color = C.ink, stroke = 2 }: { d: string; size?: number; color?: string; stroke?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      <Path d={d} />
    </Svg>
  );
}

export const UI_ICONS = {
  home: 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z',
  grid: 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
  ticket: 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4z M13 5v14',
  help: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3 M12 17h.01',
  back: 'M15 18l-6-6 6-6',
  check: 'M20 6 9 17l-5-5',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3',
  pin: 'M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
  chat: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
  mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M22 6l-10 7L2 6',
  copy: 'M9 9h11v11H9z M5 15H4V4h11v1',
  share: 'M4 12v8h16v-8 M16 6l-4-4-4 4 M12 2v13',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 6v6l4 2',
  tag: 'M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z M7 7h.01',
  chevron: 'M9 18l6-6-6-6',
  calendar: 'M3 4h18v18H3z M16 2v4 M8 2v4 M3 10h18'
};

export function ServiceTile({ svc, size = 52 }: { svc: Pick<CatalogService, 'id' | 'bg' | 'fg'>; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.3, backgroundColor: svc.bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon d={ICONS[svc.id as keyof typeof ICONS]} size={size * 0.48} color={svc.fg} />
    </View>
  );
}

export function Logo({ size = 30, light = false }: { size?: number; light?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Rect width="64" height="64" rx="18" fill={C.mint} />
        <Path d="M20 18v28 M44 18v28 M20 32h24" stroke={C.green} strokeWidth="7" strokeLinecap="round" />
        <Circle cx="48" cy="16" r="5" fill={C.white} />
      </Svg>
      <Text style={{ fontSize: size * 0.62, fontWeight: '800', color: light ? C.white : C.ink, letterSpacing: -0.5 }}>Handdyman</Text>
    </View>
  );
}

type BtnKind = 'primary' | 'dark' | 'ghost' | 'danger';
export function Button({ label, onPress, kind = 'primary', disabled, busy, icon, style }: {
  label: string; onPress: () => void; kind?: BtnKind; disabled?: boolean; busy?: boolean; icon?: string; style?: StyleProp<ViewStyle>;
}) {
  const bg = { primary: C.mint, dark: C.green, ghost: C.tile, danger: '#FBE9E5' }[kind];
  const fg = { primary: C.green, dark: C.white, ghost: C.ink, danger: C.danger }[kind];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || busy}
      style={({ pressed }) => [s.btn, { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.85 : 1 }, style]}
    >
      {busy ? <ActivityIndicator color={fg} /> : (
        <>
          {icon ? <Icon d={icon} size={18} color={fg} /> : null}
          <Text style={[s.btnText, { color: fg }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

export function Field({ label, error, ...props }: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput placeholderTextColor="#8A9893" accessibilityLabel={label} accessibilityHint={error || undefined} {...props} style={[s.input, error ? { borderColor: C.danger } : null, props.style]} />
      {error ? <Text style={s.err}>{error}</Text> : null}
    </View>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!active }}
      style={[s.chip, active ? { backgroundColor: C.green, borderColor: C.green } : null]}>
      <Text style={[s.chipText, active ? { color: C.white } : null]}>{label}</Text>
    </Pressable>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function H({ children, size = 20, color = C.ink, style }: { children: React.ReactNode; size?: number; color?: string; style?: object }) {
  return <Text style={[{ fontSize: size, fontWeight: '800', color, letterSpacing: -0.4 }, style]}>{children}</Text>;
}

export function P({ children, color = C.muted, size = 14, style }: { children: React.ReactNode; color?: string; size?: number; style?: object }) {
  return <Text style={[{ fontSize: size, color, lineHeight: size * 1.45 }, style]}>{children}</Text>;
}

export function Banner({ text, tone = 'info' }: { text: string; tone?: 'info' | 'error' | 'ok' }) {
  const map = { info: ['#EEF0FF', C.violet], error: ['#FBE9E5', C.danger], ok: [C.mintBg, C.green2] } as const;
  return (
    <View style={{ backgroundColor: map[tone][0], borderRadius: 12, padding: 12 }}>
      <Text style={{ color: map[tone][1], fontSize: 13, fontWeight: '600' }}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  btn: { minHeight: 52, borderRadius: 16, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnText: { fontSize: 16, fontWeight: '700' },
  label: { fontSize: 13, fontWeight: '700', color: C.ink },
  input: { minHeight: 50, borderWidth: 1.5, borderColor: C.border, borderRadius: 14, paddingHorizontal: 14, fontSize: 16, color: C.ink, backgroundColor: C.white },
  err: { color: C.danger, fontSize: 12, fontWeight: '600' },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, borderWidth: 1.5, borderColor: C.border, backgroundColor: C.white },
  chipText: { fontSize: 14, fontWeight: '600', color: C.ink },
  card: { backgroundColor: C.white, borderRadius: 20, borderWidth: 1, borderColor: C.border, padding: 16 }
});
