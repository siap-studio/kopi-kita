import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, SectionList, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { QtyStepper } from '../../components/QtyStepper';
import { IconButton, ItemTile, Tag, tap, Txt } from '../../components/ui';
import business from '../../data/business.json';
import menu from '../../data/menu.json';
import { greeting, openStatus } from '../../lib/hours';
import { MenuItem, useStore } from '../../lib/store';
import { colors, fonts, radius, rm, shadow, space } from '../../lib/theme';

const SECTIONS = [
  { key: 'Drinks', local: 'Minuman' },
  { key: 'Meals', local: 'Makanan' },
  { key: 'Kuih', local: 'Kuih-muih & pencuci mulut' },
];
const FILTERS = ['All', ...SECTIONS.map((s) => s.key)];

export default function MenuScreen() {
  const insets = useSafeAreaInsets();
  const { cart, add, setQty, cartCount, subtotal } = useStore();
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const status = openStatus();

  const qtyOf = (id: string) => cart.find((l) => l.itemId === id)?.qty ?? 0;
  const onAdd = (id: string) => { tap(); add(id); };

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SECTIONS.filter((s) => filter === 'All' || s.key === filter)
      .map((s) => ({
        ...s,
        data: menu.filter((m) => m.category === s.key && (!q || `${m.name} ${m.local} ${m.description}`.toLowerCase().includes(q))),
      }))
      .filter((s) => s.data.length > 0);
  }, [filter, query]);

  const favourites = menu.filter((m) => m.popular);
  const searching = query.trim().length > 0;

  return (
    <View style={styles.flex}>
      <SectionList
        sections={sections}
        keyExtractor={(m) => m.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingTop: insets.top + space.lg, paddingBottom: 120 }}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
            <View style={styles.pad}>
              <Txt variant="eyebrow">{business.name} · Kajang</Txt>
              <Txt variant="display" style={styles.greeting}>{greeting()}.</Txt>
              <Txt variant="italic" style={styles.sub}>Kopi, makan, kuih. Ready in about {business.prepMinutes} minutes.</Txt>
              <View style={styles.statusRow}>
                <View style={[styles.statusDot, { backgroundColor: status.open ? '#2E9E6A' : colors.chili }]} />
                <Txt variant="label">{status.label}</Txt>
              </View>
              <View style={styles.statusRow}>
                <Ionicons name="bicycle-outline" size={15} color={colors.muted} />
                <Txt variant="label">Free delivery over RM{business.freeDeliveryMin} · pickup always free</Txt>
              </View>

              <View style={styles.search}>
                <Ionicons name="search" size={18} color={colors.muted} />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search teh tarik, nasi lemak, kuih…"
                  placeholderTextColor={colors.faint}
                  style={styles.searchInput}
                  returnKeyType="search"
                />
                {searching && (
                  <Pressable accessibilityLabel="Clear search" onPress={() => setQuery('')} hitSlop={8}>
                    <Ionicons name="close-circle" size={18} color={colors.faint} />
                  </Pressable>
                )}
              </View>
            </View>

            {!searching && filter === 'All' && (
              <>
                <View style={[styles.pad, styles.sectionTitleRow]}>
                  <Txt variant="title">House favourites</Txt>
                  <Txt variant="caption">What regulars order</Txt>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.favRow}>
                  {favourites.map((m) => (
                    <FavouriteCard key={m.id} item={m} qty={qtyOf(m.id)} onAdd={() => onAdd(m.id)} />
                  ))}
                </ScrollView>
              </>
            )}

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
              {FILTERS.map((f) => {
                const on = f === filter;
                return (
                  <Pressable key={f} onPress={() => setFilter(f)} style={[styles.filter, on && styles.filterOn]} accessibilityState={{ selected: on }}>
                    <Txt variant="label" style={[styles.filterText, on && styles.filterTextOn]}>{f === 'Kuih' ? 'Kuih & desserts' : f}</Txt>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        }
        renderSectionHeader={({ section }) => (
          <View style={[styles.pad, styles.sectionHeader]}>
            <Txt variant="title">{section.key === 'Kuih' ? 'Kuih & desserts' : section.key}</Txt>
            <Txt variant="italic">{section.local}</Txt>
          </View>
        )}
        renderItem={({ item, index, section }) => (
          <MenuRow
            item={item}
            qty={qtyOf(item.id)}
            onAdd={() => onAdd(item.id)}
            onQty={(q) => setQty(item.id, q)}
            last={index === section.data.length - 1}
          />
        )}
        ListEmptyComponent={
          <View style={styles.noResults}>
            <Txt variant="title">Nothing called “{query}”</Txt>
            <Txt variant="body" style={{ color: colors.muted, textAlign: 'center' }}>Try “kopi”, “mee” or “pandan”. Or ask Kiah, our assistant.</Txt>
          </View>
        }
      />

      {cartCount > 0 && (
        <Pressable style={({ pressed }) => [styles.bagBar, shadow, pressed && { opacity: 0.92 }]} onPress={() => router.push('/cart')}>
          <View style={styles.bagCount}>
            <Txt variant="label" style={styles.bagCountText}>{cartCount}</Txt>
          </View>
          <Txt variant="bodyStrong" style={[styles.bagText, styles.flex]}>View bag</Txt>
          <Txt variant="price" style={styles.bagText}>{rm(subtotal)}</Txt>
        </Pressable>
      )}
    </View>
  );
}

function FavouriteCard({ item, qty, onAdd }: { item: MenuItem; qty: number; onAdd: () => void }) {
  return (
    <View style={styles.fav}>
      <View style={[styles.favArt, { backgroundColor: item.tint }]}>
        <Ionicons name={item.icon as keyof typeof Ionicons.glyphMap} size={44} color={item.ink} />
        {qty > 0 && (
          <View style={styles.favBadge}>
            <Txt variant="caption" style={styles.favBadgeText}>{qty} in bag</Txt>
          </View>
        )}
      </View>
      <Txt variant="heading" numberOfLines={1} style={{ marginTop: space.sm }}>{item.name}</Txt>
      <Txt variant="italic" numberOfLines={1} style={{ fontSize: 13 }}>{item.local}</Txt>
      <View style={styles.favFoot}>
        <Txt variant="price">{rm(item.price)}</Txt>
        <IconButton icon="add" label={`Add ${item.name}`} tone="solid" size={32} onPress={onAdd} />
      </View>
    </View>
  );
}

function MenuRow({ item, qty, onAdd, onQty, last }: { item: MenuItem; qty: number; onAdd: () => void; onQty: (q: number) => void; last: boolean }) {
  return (
    <View style={[styles.row, !last && styles.rowLine]}>
      <ItemTile icon={item.icon} tint={item.tint} ink={item.ink} no={item.no} size={68} />
      <View style={styles.rowBody}>
        <View style={styles.rowTop}>
          <Txt variant="heading" style={styles.flex}>{item.name}</Txt>
          <Txt variant="price">{rm(item.price)}</Txt>
        </View>
        <Txt variant="italic" style={{ fontSize: 13 }}>{item.local}</Txt>
        <Txt variant="caption" numberOfLines={2} style={styles.desc}>{item.description}</Txt>
        <View style={styles.rowFoot}>
          <View style={styles.tags}>
            {item.tags.filter((t) => t !== 'halal').map((t) => <Tag key={t} label={t} />)}
          </View>
          {qty > 0 ? (
            <QtyStepper qty={qty} onChange={onQty} compact />
          ) : (
            <Pressable accessibilityRole="button" accessibilityLabel={`Add ${item.name}`} onPress={onAdd} style={({ pressed }) => [styles.addBtn, pressed && { opacity: 0.7 }]}>
              <Ionicons name="add" size={16} color={colors.brand} />
              <Txt variant="label" style={styles.addText}>Add</Txt>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pad: { paddingHorizontal: space.xl },
  greeting: { marginTop: space.sm },
  sub: { marginTop: 2, marginBottom: space.xs, fontSize: 15 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: space.sm },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginHorizontal: 3.5 },
  search: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.lg, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, paddingHorizontal: space.md, height: 48 },
  searchInput: { flex: 1, fontFamily: fonts.regular, fontSize: 15, color: colors.ink, height: '100%', outlineStyle: 'none' } as object,
  sectionTitleRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: space.xl },
  favRow: { paddingHorizontal: space.xl, gap: space.md, paddingTop: space.md },
  fav: { width: 156, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: space.sm, paddingBottom: space.md },
  favArt: { height: 112, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  favBadge: { position: 'absolute', top: 8, right: 8, backgroundColor: colors.ink, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 2 },
  favBadgeText: { color: colors.white, fontSize: 11 },
  favFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.sm },
  filters: { paddingHorizontal: space.xl, gap: space.sm, paddingTop: space.xl, paddingBottom: space.xs },
  filter: { paddingHorizontal: 14, height: 36, justifyContent: 'center', borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card },
  filterOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  filterText: { color: colors.body },
  filterTextOn: { color: colors.white },
  sectionHeader: { paddingTop: space.xl, paddingBottom: space.xs },
  row: { flexDirection: 'row', gap: space.md, marginHorizontal: space.xl, paddingVertical: space.lg },
  rowLine: { borderBottomWidth: 1, borderColor: colors.line },
  rowBody: { flex: 1 },
  rowTop: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
  desc: { marginTop: 4 },
  rowFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.sm, minHeight: 32 },
  tags: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', flex: 1 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 32, paddingHorizontal: 12, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.brand },
  addText: { color: colors.brand, fontFamily: fonts.semibold },
  noResults: { alignItems: 'center', gap: space.sm, padding: space.xxl },
  bagBar: { position: 'absolute', left: space.lg, right: space.lg, bottom: space.lg, height: 56, borderRadius: radius.lg, backgroundColor: colors.brandDeep, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.md, gap: space.md },
  bagCount: { minWidth: 30, height: 30, borderRadius: 15, backgroundColor: colors.butter, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  bagCountText: { color: colors.ink, fontFamily: fonts.bold },
  bagText: { color: colors.white },
});
