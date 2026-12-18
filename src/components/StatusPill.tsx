import { StyleSheet, Text, View } from 'react-native';
import { OrderStatus } from '../lib/store';
import { colors, fonts, radius } from '../lib/theme';

export const STATUS_TONE: Record<OrderStatus, { bg: string; fg: string }> = {
  Received: { bg: colors.butterSoft, fg: '#8A6410' },
  Preparing: { bg: '#E6ECF6', fg: '#2F4E86' },
  Ready: { bg: '#E3F1E8', fg: '#2E7D4F' },
  Completed: { bg: colors.sunk, fg: colors.muted },
  Cancelled: { bg: colors.chiliSoft, fg: colors.chili },
};

export function StatusPill({ status }: { status: OrderStatus }) {
  const t = STATUS_TONE[status];
  return (
    <View style={[styles.pill, { backgroundColor: t.bg }]}>
      <View style={[styles.dot, { backgroundColor: t.fg }]} />
      <Text style={[styles.text, { color: t.fg }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, alignSelf: 'flex-start' },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { fontFamily: fonts.semibold, fontSize: 12 },
});
