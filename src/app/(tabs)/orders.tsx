import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, SectionList, StyleSheet, View } from 'react-native';
import { ScreenHeader } from '../../components/ScreenHeader';
import { StatusPill } from '../../components/StatusPill';
import { Button, EmptyState, tap, Txt } from '../../components/ui';
import { Order, orderStatus, useStore } from '../../lib/store';
import { colors, radius, rm, space } from '../../lib/theme';
import { useNow } from '../../lib/useNow';

export default function OrdersScreen() {
  const { orders, reorder } = useStore();
  const now = useNow();

  const active = orders.filter((o) => ['Received', 'Preparing', 'Ready'].includes(orderStatus(o, now)));
  const past = orders.filter((o) => !active.includes(o));
  const sections = [
    { title: 'In progress', data: active },
    { title: 'Past orders', data: past },
  ].filter((s) => s.data.length);

  if (orders.length === 0) {
    return (
      <View style={styles.flex}>
        <ScreenHeader eyebrow="History" title="Orders" />
        <EmptyState
          icon="receipt-outline"
          title="Your orders will live here"
          body="Track what's brewing, and reorder your usual in one tap."
          action={<Button label="Start an order" icon="cafe-outline" onPress={() => router.navigate('/')} style={{ marginTop: space.sm }} />}
        />
      </View>
    );
  }

  const again = (o: Order) => { tap(); reorder(o); router.navigate('/cart'); };

  return (
    <SectionList
      sections={sections}
      keyExtractor={(o) => o.id}
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={<ScreenHeader eyebrow={`${orders.length} order${orders.length > 1 ? 's' : ''}`} title="Orders" />}
      contentContainerStyle={{ paddingBottom: space.xxl }}
      renderSectionHeader={({ section }) => <Txt variant="eyebrow" style={styles.sectionTitle}>{section.title}</Txt>}
      renderItem={({ item: o }) => {
        const status = orderStatus(o, now);
        const isActive = active.includes(o);
        return (
          <Pressable
            style={({ pressed }) => [styles.card, isActive && styles.cardActive, pressed && { opacity: 0.9 }]}
            onPress={() => router.push({ pathname: '/order/[id]', params: { id: o.id } })}
          >
            <View style={styles.top}>
              <View style={styles.flex}>
                <Txt variant="heading">Order #{o.id}</Txt>
                <Txt variant="caption">
                  {new Date(o.createdAt).toLocaleString('en-MY', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })} · {o.mode === 'pickup' ? 'Pickup' : 'Delivery'}
                </Txt>
              </View>
              <StatusPill status={status} />
            </View>
            <Txt variant="body" numberOfLines={2} style={styles.items}>{o.lines.map((l) => `${l.qty}× ${l.name}`).join(', ')}</Txt>
            <View style={styles.foot}>
              <Txt variant="price">{rm(o.total)}</Txt>
              {isActive ? (
                <View style={styles.link}>
                  <Txt variant="label" style={{ color: colors.brand }}>Track order</Txt>
                  <Ionicons name="chevron-forward" size={14} color={colors.brand} />
                </View>
              ) : (
                <Pressable onPress={() => again(o)} hitSlop={8} style={styles.again} accessibilityRole="button" accessibilityLabel={`Order ${o.id} again`}>
                  <Ionicons name="refresh" size={14} color={colors.ink} />
                  <Txt variant="label" style={{ color: colors.ink }}>Order again</Txt>
                </Pressable>
              )}
            </View>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  sectionTitle: { paddingHorizontal: space.xl, marginTop: space.lg, marginBottom: space.sm },
  card: { marginHorizontal: space.xl, marginBottom: space.md, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: space.lg },
  cardActive: { borderColor: colors.brand, borderLeftWidth: 4 },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  items: { marginTop: space.sm },
  foot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: space.md, paddingTop: space.md, borderTopWidth: 1, borderColor: colors.line },
  link: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  again: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: colors.line, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6 },
});
