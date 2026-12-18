import Ionicons from '@expo/vector-icons/Ionicons';
import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Dashed, EmptyState, IconName, Txt } from '../../components/ui';
import business from '../../data/business.json';
import { clock } from '../../lib/hours';
import { CANCEL_WINDOW_MS, Order, OrderStatus, orderStatus, useStore } from '../../lib/store';
import { colors, fonts, radius, rm, space } from '../../lib/theme';
import { useNow } from '../../lib/useNow';

const STEP_OFFSETS_MIN: Record<Exclude<OrderStatus, 'Cancelled'>, number> = { Received: 0, Preparing: 1, Ready: 3, Completed: 10 };
const ORDER: Exclude<OrderStatus, 'Cancelled'>[] = ['Received', 'Preparing', 'Ready', 'Completed'];

function copy(status: OrderStatus, order: Order) {
  const pickup = order.mode === 'pickup';
  switch (status) {
    case 'Received': return { title: 'Order received', body: 'The kitchen will start on it in a moment.', icon: 'checkmark-circle' as IconName };
    case 'Preparing': return { title: 'Brewing & cooking', body: 'Everything is being made fresh right now.', icon: 'flame' as IconName };
    case 'Ready': return pickup
      ? { title: 'Ready at the counter', body: `Show order #${order.id} when you arrive.`, icon: 'bag-check' as IconName }
      : { title: 'On the way to you', body: 'Your rider has left the shop.', icon: 'bicycle' as IconName };
    case 'Completed': return { title: pickup ? 'Collected. Enjoy!' : 'Delivered. Enjoy!', body: 'Thanks for ordering from Kopi Kita.', icon: 'heart' as IconName };
    case 'Cancelled': return { title: 'Order cancelled', body: 'Nothing was charged.', icon: 'close-circle' as IconName };
  }
}

const stepLabel = (s: OrderStatus, mode: Order['mode']) =>
  s === 'Ready' ? (mode === 'pickup' ? 'Ready for pickup' : 'Out for delivery') : s === 'Completed' ? (mode === 'pickup' ? 'Collected' : 'Delivered') : s;

export default function OrderDetail() {
  const { id, placed } = useLocalSearchParams<{ id: string; placed?: string }>();
  const { orders, cancelOrder } = useStore();
  const now = useNow(1000);
  const order = orders.find((o) => o.id === id);

  if (!order) return <EmptyState icon="search-outline" title="Order not found" body="It may have been placed on another device." />;

  const status = orderStatus(order, now);
  const c = copy(status, order);
  const reached = ORDER.indexOf(status as (typeof ORDER)[number]);
  const leftMs = CANCEL_WINDOW_MS - (now - order.createdAt);
  const canCancel = !order.cancelled && leftMs > 0;
  const mmss = `${Math.floor(leftMs / 60000)}:${String(Math.floor((leftMs % 60000) / 1000)).padStart(2, '0')}`;
  const heroTone = status === 'Cancelled' ? colors.chili : colors.brandDeep;

  const whatsapp = () =>
    Linking.openURL(`https://wa.me/${business.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Hi Kopi Kita, about my order #${order.id}`)}`);

  return (
    <ScrollView contentContainerStyle={styles.body}>
      <View style={[styles.hero, { backgroundColor: heroTone }]}>
        <View style={styles.heroIcon}><Ionicons name={c.icon} size={22} color={heroTone} /></View>
        {placed === '1' && status !== 'Cancelled' && <Txt variant="eyebrow" style={styles.heroEyebrow}>Thanks, {order.customerName.split(' ')[0]}</Txt>}
        <Txt variant="display" style={styles.heroTitle}>{c.title}</Txt>
        <Txt variant="body" style={styles.heroBody}>{c.body}</Txt>
        {status !== 'Cancelled' && status !== 'Completed' && (
          <View style={styles.eta}>
            <Txt variant="caption" style={styles.etaLabel}>{order.mode === 'pickup' ? 'Ready by' : 'Arrives around'}</Txt>
            <Txt variant="title" style={styles.etaTime}>{clock(order.createdAt + (order.mode === 'pickup' ? 15 : 35) * 60000)}</Txt>
          </View>
        )}
      </View>

      {status !== 'Cancelled' && (
        <Card>
          {ORDER.map((s, i) => {
            const done = i <= reached;
            const current = i === reached;
            return (
              <View key={s} style={styles.step}>
                <View style={styles.rail}>
                  <View style={[styles.node, done && styles.nodeDone, current && styles.nodeCurrent]}>
                    {done && !current && <Ionicons name="checkmark" size={11} color={colors.white} />}
                  </View>
                  {i < ORDER.length - 1 && <View style={[styles.railLine, i < reached && styles.railLineDone]} />}
                </View>
                <View style={styles.stepText}>
                  <Txt variant={current ? 'bodyStrong' : 'body'} style={!done && { color: colors.faint }}>{stepLabel(s, order.mode)}</Txt>
                  <Txt variant="caption" style={!done && { color: colors.faint }}>
                    {done ? clock(order.createdAt + STEP_OFFSETS_MIN[s] * 60000) : 'Pending'}
                  </Txt>
                </View>
              </View>
            );
          })}
          <Txt variant="caption" style={styles.demoNote}>Demo timeline runs faster than real life.</Txt>
        </Card>
      )}

      <Card>
        <View style={styles.receiptHead}>
          <Txt variant="eyebrow">Receipt</Txt>
          <Txt variant="caption">#{order.id} · {new Date(order.createdAt).toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' })}</Txt>
        </View>
        {order.lines.map((l) => (
          <View key={l.itemId} style={styles.row}>
            <Txt variant="body" style={{ flex: 1 }}><Txt variant="bodyStrong">{l.qty}×</Txt>  {l.name}</Txt>
            <Txt variant="body">{rm(l.price * l.qty)}</Txt>
          </View>
        ))}
        <Dashed />
        <View style={styles.row}><Txt variant="caption">Subtotal</Txt><Txt variant="caption">{rm(order.subtotal)}</Txt></View>
        <View style={styles.row}><Txt variant="caption">Delivery</Txt><Txt variant="caption">{order.deliveryFee ? rm(order.deliveryFee) : 'Free'}</Txt></View>
        <View style={[styles.row, { marginTop: 4 }]}><Txt variant="bodyStrong">Total</Txt><Txt variant="price" style={{ fontSize: 18 }}>{rm(order.total)}</Txt></View>
        <Dashed />
        <Info icon={order.mode === 'pickup' ? 'walk-outline' : 'bicycle-outline'} text={order.mode === 'pickup' ? `Pickup · ${business.address}` : `Delivery · ${order.address}`} />
        <Info icon="person-outline" text={`${order.customerName} · ${order.phone}`} />
        {order.note && <Info icon="create-outline" text={`“${order.note}”`} />}
        <Info icon="wallet-outline" text="Pay on collection or delivery" />
      </Card>

      <View style={styles.actions}>
        <Button label="Message us on WhatsApp" icon="logo-whatsapp" variant="secondary" onPress={whatsapp} />
        <Button label="Ask Kiah a question" icon="chatbubble-ellipses-outline" variant="ghost" onPress={() => router.navigate('/assistant')} />
        {canCancel && (
          <Button label={`Cancel order · ${mmss} left`} variant="danger" onPress={() => cancelOrder(order.id)} />
        )}
      </View>
    </ScrollView>
  );
}

function Info({ icon, text }: { icon: IconName; text: string }) {
  return (
    <View style={styles.info}>
      <Ionicons name={icon} size={16} color={colors.muted} style={{ marginTop: 2 }} />
      <Txt variant="label" style={{ flex: 1 }}>{text}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.xl, paddingTop: space.xs, gap: space.md, paddingBottom: space.xxl },
  hero: { borderRadius: radius.xl, padding: space.xl },
  heroIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', marginBottom: space.md },
  heroEyebrow: { color: colors.butter },
  heroTitle: { color: colors.white, marginTop: 4, fontSize: 30 },
  heroBody: { color: 'rgba(255,255,255,0.82)', marginTop: 4 },
  eta: { marginTop: space.lg, paddingTop: space.md, borderTopWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  etaLabel: { color: 'rgba(255,255,255,0.7)' },
  etaTime: { color: colors.white, fontSize: 26, marginTop: 2 },
  step: { flexDirection: 'row', gap: space.md },
  rail: { alignItems: 'center', width: 20 },
  node: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: colors.line, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  nodeDone: { backgroundColor: colors.brand, borderColor: colors.brand },
  nodeCurrent: { backgroundColor: colors.card, borderColor: colors.brand, borderWidth: 5 },
  railLine: { flex: 1, width: 2, backgroundColor: colors.line, marginVertical: 2 },
  railLineDone: { backgroundColor: colors.brand },
  stepText: { flex: 1, paddingBottom: space.lg },
  demoNote: { fontFamily: fonts.displayItalic, marginTop: -space.xs },
  receiptHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3, gap: space.md },
  info: { flexDirection: 'row', gap: space.sm, paddingVertical: 4 },
  actions: { gap: space.sm, marginTop: space.xs },
});
