import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { ReactNode, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Field } from '../components/Field';
import { Button, Card, Dashed, EmptyState, IconName, Txt } from '../components/ui';
import business from '../data/business.json';
import { clock } from '../lib/hours';
import { deliveryFeeFor, FulfilmentMode, getItem, useStore } from '../lib/store';
import { colors, fonts, radius, rm, space } from '../lib/theme';

const PHONE_RE = /^(\+?6?0)1\d[-\s]?\d{3,4}[-\s]?\d{4}$/;
type Errors = Partial<Record<'name' | 'phone' | 'address', string>>;

export default function CheckoutScreen() {
  const insets = useSafeAreaInsets();
  const { cart, subtotal, cartCount, placeOrder } = useStore();
  const [mode, setMode] = useState<FulfilmentMode>('pickup');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  if (cartCount === 0) {
    return <EmptyState icon="bag-handle-outline" title="Your bag is empty" body="Add something from the menu first." />;
  }

  const fee = deliveryFeeFor(subtotal, mode);
  const readyAt = clock(Date.now() + (business.prepMinutes + (mode === 'delivery' ? 20 : 0)) * 60000);

  const submit = async () => {
    const e: Errors = {};
    if (!name.trim()) e.name = 'So we know whose order it is.';
    if (!PHONE_RE.test(phone.trim())) e.phone = 'Use a Malaysian mobile number, like 012-345 6789.';
    if (mode === 'delivery' && address.trim().length < 10) e.address = 'Include house number, street and postcode.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 600));
    const order = placeOrder({ mode, customerName: name.trim(), phone: phone.trim(), address: mode === 'delivery' ? address.trim() : undefined, note: note.trim() || undefined });
    router.replace({ pathname: '/order/[id]', params: { id: order.id, placed: '1' } });
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Section n={1} title="How would you like it?">
          <View style={styles.options}>
            <Option
              icon="walk-outline" title="Self-pickup" meta={`Free · ready ~${clock(Date.now() + business.prepMinutes * 60000)}`}
              selected={mode === 'pickup'} onPress={() => setMode('pickup')}
            />
            <Option
              icon="bicycle-outline" title="Delivery"
              meta={`${subtotal >= business.freeDeliveryMin ? 'Free' : rm(business.deliveryFee)} · within ${business.deliveryRadiusKm} km`}
              selected={mode === 'delivery'} onPress={() => setMode('delivery')}
            />
          </View>
          {mode === 'pickup' && (
            <View style={styles.pickupNote}>
              <Ionicons name="location-outline" size={16} color={colors.muted} />
              <Txt variant="caption" style={{ flex: 1 }}>{business.address}</Txt>
            </View>
          )}
        </Section>

        <Section n={2} title="Your details">
          <Field label="Name" value={name} onChangeText={setName} placeholder="Aisyah" autoComplete="name" error={errors.name} />
          <Field label="Mobile number" value={phone} onChangeText={setPhone} placeholder="012-345 6789" keyboardType="phone-pad" autoComplete="tel" error={errors.phone} hint="We'll WhatsApp you order updates." />
          {mode === 'delivery' && (
            <Field label="Delivery address" value={address} onChangeText={setAddress} placeholder="No. 8, Jalan Mawar 2, Taman Sri, 43000 Kajang" multiline error={errors.address} />
          )}
          <Field label="Note for the kitchen" value={note} onChangeText={setNote} placeholder="Optional. Kurang manis, no peanuts…" />
        </Section>

        <Section n={3} title="Review">
          <Card>
            {cart.map((l) => {
              const item = getItem(l.itemId);
              return item ? (
                <View key={l.itemId} style={styles.row}>
                  <Txt variant="body" style={{ flex: 1 }}><Txt variant="bodyStrong">{l.qty}×</Txt>  {item.name}</Txt>
                  <Txt variant="body">{rm(item.price * l.qty)}</Txt>
                </View>
              ) : null;
            })}
            <Dashed />
            <View style={styles.row}><Txt variant="body">Subtotal</Txt><Txt variant="body">{rm(subtotal)}</Txt></View>
            <View style={styles.row}><Txt variant="body">Delivery</Txt><Txt variant="body" style={fee === 0 ? { color: colors.brand, fontFamily: fonts.semibold } : undefined}>{fee === 0 ? 'Free' : rm(fee)}</Txt></View>
            <Dashed />
            <View style={styles.row}><Txt variant="bodyStrong">Total</Txt><Txt variant="price" style={{ fontSize: 18 }}>{rm(subtotal + fee)}</Txt></View>
          </Card>
          <View style={styles.payRow}>
            <Ionicons name="wallet-outline" size={16} color={colors.muted} />
            <Txt variant="caption" style={{ flex: 1 }}>Pay when you collect or on delivery: cash, card, DuitNow QR, Touch ’n Go or GrabPay.</Txt>
          </View>
        </Section>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, space.lg) }]}>
        <View style={styles.footerMeta}>
          <Txt variant="caption">{mode === 'pickup' ? 'Ready for pickup by' : 'Arrives around'} <Txt variant="caption" style={{ color: colors.ink, fontFamily: fonts.semibold }}>{readyAt}</Txt></Txt>
        </View>
        <Button label={`Place order · ${rm(subtotal + fee)}`} onPress={submit} loading={submitting} />
      </View>
    </KeyboardAvoidingView>
  );
}

function Section({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <View style={styles.num}><Txt variant="label" style={styles.numText}>{n}</Txt></View>
        <Txt variant="title" style={{ fontSize: 19 }}>{title}</Txt>
      </View>
      {children}
    </View>
  );
}

function Option({ icon, title, meta, selected, onPress }: { icon: IconName; title: string; meta: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ selected }} style={[styles.option, selected && styles.optionOn]}>
      <View style={styles.optionTop}>
        <Ionicons name={icon} size={22} color={selected ? colors.brand : colors.body} />
        <View style={[styles.radio, selected && styles.radioOn]}>{selected && <View style={styles.radioDot} />}</View>
      </View>
      <Txt variant="heading" style={{ marginTop: space.sm }}>{title}</Txt>
      <Txt variant="caption">{meta}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { padding: space.xl, paddingTop: space.sm, gap: space.xl, paddingBottom: 170 },
  section: { gap: space.md },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  num: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  numText: { color: colors.white, fontFamily: fonts.bold, fontSize: 12 },
  options: { flexDirection: 'row', gap: space.md },
  option: { flex: 1, padding: space.md, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card },
  optionOn: { borderColor: colors.brand, borderWidth: 1.5, backgroundColor: colors.brandSoft },
  optionTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: colors.faint, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: colors.brand },
  radioDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.brand },
  pickupNote: { flexDirection: 'row', gap: 6, alignItems: 'flex-start' },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3, gap: space.md },
  payRow: { flexDirection: 'row', gap: 6, alignItems: 'flex-start' },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: space.xl, paddingTop: space.md, backgroundColor: colors.paper, borderTopWidth: 1, borderColor: colors.line, gap: space.sm },
  footerMeta: { alignItems: 'center' },
});
