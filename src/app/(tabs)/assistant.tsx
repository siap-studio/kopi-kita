import Ionicons from '@expo/vector-icons/Ionicons';
import * as Linking from 'expo-linking';
import { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TypingDots } from '../../components/TypingDots';
import { tap, Txt } from '../../components/ui';
import business from '../../data/business.json';
import { aiEnabled, ask, ChatMessage, SUGGESTIONS } from '../../lib/bot';
import { clock } from '../../lib/hours';
import { colors, fonts, radius, space } from '../../lib/theme';

let counter = 0;
const newId = () => `${Date.now()}-${counter++}`;

const SOURCE_LABEL: Record<NonNullable<ChatMessage['source']>, string> = {
  faq: 'From our FAQ',
  ai: 'AI answer, based on our menu & FAQ',
  fallback: 'Passed to our staff',
};

function Avatar({ size = 28 }: { size?: number }) {
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <Txt style={[styles.avatarText, { fontSize: size * 0.5 }]}>K</Txt>
    </View>
  );
}

export default function AssistantScreen() {
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const listRef = useRef<FlatList<ChatMessage>>(null);

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || thinking) return;
    tap();
    const userMsg: ChatMessage = { id: newId(), role: 'user', text, at: Date.now() };
    const history = messages;
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setThinking(true);
    const reply = await ask(text, history);
    if (reply.source !== 'ai') await new Promise((r) => setTimeout(r, 700));
    setMessages((prev) => [...prev, { id: newId(), role: 'assistant', text: reply.text, source: reply.source, at: Date.now() }]);
    setThinking(false);
  };

  useEffect(() => {
    const t = setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 60);
    return () => clearTimeout(t);
  }, [messages, thinking]);

  const whatsapp = () => Linking.openURL(`https://wa.me/${business.whatsapp.replace(/\D/g, '')}`);
  const canSend = input.trim().length > 0 && !thinking;

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.header, { paddingTop: insets.top + space.md }]}>
        <Avatar size={44} />
        <View style={styles.flex}>
          <Txt variant="title" style={{ fontSize: 20 }}>Kiah</Txt>
          <View style={styles.online}>
            <View style={styles.onlineDot} />
            <Txt variant="caption">Online · replies instantly</Txt>
          </View>
        </View>
        <View style={styles.mode}>
          <Ionicons name={aiEnabled ? 'sparkles' : 'flash'} size={12} color={colors.brand} />
          <Txt variant="caption" style={styles.modeText}>{aiEnabled ? 'AI' : 'Offline'}</Txt>
        </View>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        ListHeaderComponent={
          <View style={styles.intro}>
            <Avatar size={56} />
            <Txt variant="title" style={styles.introTitle}>Hai, saya Kiah.</Txt>
            <Txt variant="body" style={styles.introBody}>
              Ask me about the menu, prices, opening hours, delivery, payment or halal status. English or Bahasa Melayu, both okay.
            </Txt>
            {messages.length === 0 && (
              <View style={styles.suggestions}>
                <Txt variant="eyebrow" style={{ alignSelf: 'flex-start', marginBottom: 2 }}>Try asking</Txt>
                {SUGGESTIONS.map((s) => (
                  <Pressable key={s} style={({ pressed }) => [styles.suggestion, pressed && { backgroundColor: colors.brandSoft }]} onPress={() => send(s)}>
                    <Txt variant="label" style={{ color: colors.ink, flex: 1 }}>{s}</Txt>
                    <Ionicons name="arrow-forward" size={15} color={colors.brand} />
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        }
        renderItem={({ item, index }) => {
          const prev = messages[index - 1];
          const firstOfRun = !prev || prev.role !== item.role;
          const mine = item.role === 'user';
          return (
            <View style={[styles.msgRow, mine ? styles.msgRowMine : null, firstOfRun && { marginTop: space.md }]}>
              {!mine && <View style={{ width: 28 }}>{firstOfRun && <Avatar />}</View>}
              <View style={[styles.msgCol, mine && { alignItems: 'flex-end' }]}>
                <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleBot]}>
                  <Txt variant="body" style={mine ? styles.mineText : styles.botText}>{item.text}</Txt>
                </View>
                <View style={[styles.meta, mine && { justifyContent: 'flex-end' }]}>
                  {!mine && item.source && <Txt variant="caption" style={styles.metaText}>{SOURCE_LABEL[item.source]} · </Txt>}
                  {item.at && <Txt variant="caption" style={styles.metaText}>{clock(item.at)}</Txt>}
                </View>
                {item.source === 'fallback' && (
                  <Pressable onPress={whatsapp} style={styles.waBtn} accessibilityRole="button">
                    <Ionicons name="logo-whatsapp" size={16} color={colors.brand} />
                    <Txt variant="label" style={{ color: colors.brand, fontFamily: fonts.semibold }}>WhatsApp {business.whatsapp}</Txt>
                  </Pressable>
                )}
              </View>
            </View>
          );
        }}
        ListFooterComponent={
          thinking ? (
            <View style={[styles.msgRow, { marginTop: space.md }]}>
              <Avatar />
              <View style={[styles.bubble, styles.bubbleBot]}><TypingDots /></View>
            </View>
          ) : undefined
        }
      />

      <View style={styles.composer}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Message Kiah…"
          placeholderTextColor={colors.faint}
          onSubmitEditing={() => send(input)}
          returnKeyType="send"
          accessibilityLabel="Message"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send message"
          disabled={!canSend}
          onPress={() => send(input)}
          style={[styles.send, !canSend && styles.sendOff]}
        >
          <Ionicons name="arrow-up" size={20} color={colors.white} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.xl, paddingBottom: space.md, borderBottomWidth: 1, borderColor: colors.line, backgroundColor: colors.paper },
  avatar: { backgroundColor: colors.brand, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.display, color: colors.butter, marginTop: -1 },
  online: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  onlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#2E9E6A' },
  mode: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.brandSoft, paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill },
  modeText: { color: colors.brand, fontFamily: fonts.semibold },
  list: { paddingHorizontal: space.lg, paddingBottom: space.lg },
  intro: { alignItems: 'center', paddingTop: space.xl, paddingHorizontal: space.sm, paddingBottom: space.sm },
  introTitle: { marginTop: space.md },
  introBody: { textAlign: 'center', color: colors.muted, marginTop: space.xs, maxWidth: 320 },
  suggestions: { alignSelf: 'stretch', marginTop: space.xl, gap: space.sm },
  suggestion: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, paddingHorizontal: space.lg, height: 48 },
  msgRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm, marginTop: 4 },
  msgRowMine: { justifyContent: 'flex-end' },
  msgCol: { maxWidth: '82%' },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.lg },
  bubbleMine: { backgroundColor: colors.brand, borderTopRightRadius: 6 },
  bubbleBot: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, borderTopLeftRadius: 6 },
  mineText: { color: colors.white },
  botText: { color: colors.ink },
  meta: { flexDirection: 'row', marginTop: 4, paddingHorizontal: 4 },
  metaText: { fontSize: 11, color: colors.faint },
  waBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: space.sm, alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.brand, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 7 },
  composer: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.md, borderTopWidth: 1, borderColor: colors.line, backgroundColor: colors.card },
  input: { flex: 1, height: 44, borderRadius: 22, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, paddingHorizontal: space.lg, fontFamily: fonts.regular, fontSize: 15, color: colors.ink, outlineStyle: 'none' } as object,
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.brand, alignItems: 'center', justifyContent: 'center' },
  sendOff: { backgroundColor: colors.faint },
});
