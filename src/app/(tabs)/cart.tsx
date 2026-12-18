import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { QtyStepper } from '../../components/QtyStepper';
import { ScreenHeader } from '../../components/ScreenHeader';
import { Button, Card, Dashed, EmptyState, ItemTile, Txt } from '../../components/ui';
import business from '../../data/business.json';
import { getItem, useStore } from '../../lib/store';
import { colors, rm, space } from '../../lib/theme';

export default function BagScreen() {
  const insets = useSafeAreaInsets();
  const { cart, setQty, subtotal, cartCount, clearCart } = useStore();

  if (cart.length === 0) {
    return (
      <View style={styles.flex}>
        <ScreenHeader eyebrow="0 items" title="Your bag" />
        <EmptyState
          icon="bag-handle-outline"
          title="Your bag is empty"
          body="Add a kopi or two from the menu. Everything you pick stays here, even if you close the app."
          action={<Button label="Browse the menu" icon="cafe-outline" onPress={() => router.navigate('/')} style={{ marginTop: space.sm }} />}
        />
      </View>
    );
  }

  const toFree = Math.max(0, business.freeDeliveryMin - subtotal);
  const progress = Math.min(1, subtotal / business.freeDeliveryMin);

  return (
    <View style={styles.flex}>
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>
        <ScreenHeader
          eyebrow={`${cartCount} item${cartCount > 1 ? 's' : ''}`}
          title="Your bag"
          right={
            <Pressable onPress={clearCart} hitSlop={8} accessibilityRole="button">
              <Txt variant="label" style={{ color: colors.chili }}>Clear all</Txt>
            </Pressable>
          }
        />

        <View style={styles.pad}>
          <Card style={styles.deliveryCard}>
            <Txt variant="label" style={{ color: colors.ink }}>
              {toFree > 0 ? `Add ${rm(toFree)} more for free delivery` : 'Free delivery unlocked'}
            </Txt>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: toFree > 0 ? colors.butter : colors.brand }]} />
            </View>
            <Txt variant="caption">Within {business.deliveryRadiusKm} km of the shop. Pickup is always free.</Txt>
          </Card>

          <Card style={{ paddingVertical: space.xs }}>
            {cart.map((line, i) => {
              const item = getItem(line.itemId);
              if (!item) return null;
              return (
                <View key={line.itemId} style={[styles.line, i < cart.length - 1 && styles.lineBorder]}>
                  <ItemTile icon={item.icon} tint={item.tint} ink={item.ink} size={52} />
                  <View style={styles.flex}>
                    <Txt variant="heading" numberOfLines={1}>{item.name}</Txt>
                    <Txt variant="caption">{rm(item.price)} each</Txt>
                  </View>
                  <View style={styles.lineRight}>
                    <Txt variant="price">{rm(item.price * line.qty)}</Txt>
                    <QtyStepper qty={line.qty} onChange={(q) => setQty(item.id, q)} compact />
                  </View>
                </View>
              );
            })}
          </Card>

          <Pressable onPress={() => router.navigate('/')} style={styles.addMore} accessibilityRole="button">
            <Txt variant="label" style={{ color: colors.brand }}>+ Add more items</Txt>
          </Pressable>

          <Card>
            <Row label="Subtotal" value={rm(subtotal)} />
            <Row label="Delivery" value="Calculated at checkout" muted />
            <Dashed />
            <Row label="Estimated total" value={rm(subtotal)} strong />
          </Card>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, space.lg) }]}>
        <Button label={`Checkout · ${rm(subtotal)}`} onPress={() => router.push('/checkout')} />
      </View>
    </View>
  );
}

function Row({ label, value, strong, muted }: { label: string; value: string; strong?: boolean; muted?: boolean }) {
  return (
    <View style={styles.row}>
      <Txt variant={strong ? 'bodyStrong' : 'body'}>{label}</Txt>
      <Txt variant={strong ? 'price' : 'body'} style={[muted && { color: colors.muted, fontSize: 13 }, strong && { fontSize: 17 }]}>{value}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pad: { paddingHorizontal: space.xl, gap: space.md, marginTop: space.sm },
  deliveryCard: { gap: space.sm },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.sunk, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md },
  lineBorder: { borderBottomWidth: 1, borderColor: colors.line },
  lineRight: { alignItems: 'flex-end', gap: space.sm },
  addMore: { alignSelf: 'center', paddingVertical: space.xs },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 3 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: space.xl, paddingTop: space.md, backgroundColor: colors.paper, borderTopWidth: 1, borderColor: colors.line },
});
