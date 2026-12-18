import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius } from '../lib/theme';
import { tap } from './ui';

export function QtyStepper({ qty, onChange, compact }: { qty: number; onChange: (q: number) => void; compact?: boolean }) {
  const h = compact ? 32 : 36;
  const change = (q: number) => { tap(); onChange(q); };
  return (
    <View style={[styles.row, { height: h }]}>
      <Pressable accessibilityLabel={qty === 1 ? 'Remove item' : 'Decrease quantity'} hitSlop={4} style={[styles.btn, { width: h }]} onPress={() => change(qty - 1)}>
        <Ionicons name={qty === 1 ? 'trash-outline' : 'remove'} size={16} color={colors.white} />
      </Pressable>
      <Text style={styles.qty}>{qty}</Text>
      <Pressable accessibilityLabel="Increase quantity" hitSlop={4} style={[styles.btn, { width: h }]} onPress={() => change(qty + 1)}>
        <Ionicons name="add" size={18} color={colors.white} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.brand, borderRadius: radius.pill },
  btn: { height: '100%', alignItems: 'center', justifyContent: 'center' },
  qty: { minWidth: 18, textAlign: 'center', fontFamily: fonts.semibold, color: colors.white, fontSize: 14, fontVariant: ['tabular-nums'] },
});
