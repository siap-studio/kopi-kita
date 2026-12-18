import Ionicons from '@expo/vector-icons/Ionicons';
import { ReactNode } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleProp, StyleSheet, Text, TextProps, TextStyle, View, ViewStyle } from 'react-native';
import { colors, fonts, radius, space } from '../lib/theme';

export type IconName = keyof typeof Ionicons.glyphMap;

type Variant = 'display' | 'title' | 'heading' | 'body' | 'bodyStrong' | 'label' | 'caption' | 'eyebrow' | 'italic' | 'price';

const variants: Record<Variant, TextStyle> = {
  display: { fontFamily: fonts.display, fontSize: 32, lineHeight: 38, color: colors.ink, letterSpacing: -0.6 },
  title: { fontFamily: fonts.display, fontSize: 22, lineHeight: 28, color: colors.ink, letterSpacing: -0.3 },
  heading: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22, color: colors.ink },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.body },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, color: colors.ink },
  label: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18, color: colors.body },
  caption: { fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 18, color: colors.muted },
  eyebrow: { fontFamily: fonts.semibold, fontSize: 11, lineHeight: 14, letterSpacing: 1.4, textTransform: 'uppercase', color: colors.muted },
  italic: { fontFamily: fonts.displayItalic, fontSize: 14, lineHeight: 19, color: colors.muted },
  price: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20, color: colors.ink, fontVariant: ['tabular-nums'] },
};

export function Txt({ variant = 'body', style, ...rest }: TextProps & { variant?: Variant; style?: StyleProp<TextStyle> }) {
  return <Text {...rest} style={[variants[variant], style]} />;
}

/** Item artwork: tinted tile with an icon and the printed-menu number. */
export function ItemTile({ icon, tint, ink, no, size = 64 }: { icon: string; tint: string; ink: string; no?: number; size?: number }) {
  return (
    <View style={[styles.tile, { width: size, height: size, backgroundColor: tint, borderRadius: size * 0.28 }]}>
      <Ionicons name={icon as IconName} size={size * 0.42} color={ink} />
      {no !== undefined && <Text style={[styles.tileNo, { color: ink }]}>{String(no).padStart(2, '0')}</Text>}
    </View>
  );
}

export function Button({
  label, onPress, icon, variant = 'primary', disabled, loading, trailing, style,
}: {
  label: string; onPress: () => void; icon?: IconName; variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  disabled?: boolean; loading?: boolean; trailing?: ReactNode; style?: StyleProp<ViewStyle>;
}) {
  const v = buttonVariants[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [styles.btn, v.box, (disabled || loading) && styles.btnDisabled, pressed && styles.pressed, style]}
    >
      {loading ? <ActivityIndicator color={v.fg} /> : (
        <>
          {icon && <Ionicons name={icon} size={18} color={v.fg} />}
          <Text style={[styles.btnText, { color: v.fg }]}>{label}</Text>
          {trailing}
        </>
      )}
    </Pressable>
  );
}

const buttonVariants = {
  primary: { box: { backgroundColor: colors.brand }, fg: colors.white },
  secondary: { box: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line }, fg: colors.ink },
  ghost: { box: { backgroundColor: 'transparent' }, fg: colors.brand },
  danger: { box: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.chili }, fg: colors.chili },
} as const;

export function IconButton({ icon, onPress, label, tone = 'default', size = 36 }: { icon: IconName; onPress: () => void; label: string; tone?: 'default' | 'solid'; size?: number }) {
  const solid = tone === 'solid';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [
        styles.iconBtn,
        { width: size, height: size, borderRadius: size / 2 },
        solid ? { backgroundColor: colors.brand } : { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line },
        pressed && styles.pressed,
      ]}
    >
      <Ionicons name={icon} size={size * 0.5} color={solid ? colors.white : colors.ink} />
    </Pressable>
  );
}

export function Tag({ label }: { label: string }) {
  const tone = label === 'spicy' ? { bg: colors.chiliSoft, fg: colors.chili } : label.startsWith('contains') ? { bg: colors.butterSoft, fg: '#8A6410' } : { bg: colors.brandSoft, fg: colors.brand };
  return (
    <View style={[styles.tag, { backgroundColor: tone.bg }]}>
      <Text style={[styles.tagText, { color: tone.fg }]}>{label}</Text>
    </View>
  );
}

/** Receipt-style dashed rule. */
export function Dashed({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.dashed, style]} />;
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function EmptyState({ icon, title, body, action }: { icon: IconName; title: string; body: string; action?: ReactNode }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={30} color={colors.brand} />
      </View>
      <Txt variant="title" style={{ textAlign: 'center' }}>{title}</Txt>
      <Txt variant="body" style={{ textAlign: 'center', color: colors.muted, maxWidth: 280 }}>{body}</Txt>
      {action}
    </View>
  );
}

export const tap = async () => {
  if (Platform.OS === 'web') return;
  const Haptics = await import('expo-haptics');
  Haptics.selectionAsync().catch(() => {});
};

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center' },
  tileNo: { position: 'absolute', top: 6, left: 8, fontFamily: fonts.semibold, fontSize: 9, letterSpacing: 0.5, opacity: 0.7 },
  btn: { minHeight: 52, borderRadius: radius.md, paddingHorizontal: space.xl, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm },
  btnText: { fontFamily: fonts.semibold, fontSize: 15.5 },
  btnDisabled: { opacity: 0.45 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  iconBtn: { alignItems: 'center', justifyContent: 'center' },
  tag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill },
  tagText: { fontFamily: fonts.medium, fontSize: 11, letterSpacing: 0.2 },
  dashed: { borderBottomWidth: 1, borderStyle: 'dashed', borderColor: colors.line, marginVertical: space.md },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: space.lg },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md, padding: space.xxl },
  emptyIcon: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.brandSoft, alignItems: 'center', justifyContent: 'center', marginBottom: space.sm },
});
