import business from '../data/business.json';
import faqs from '../data/faq.json';
import menu from '../data/menu.json';

export type ChatRole = 'user' | 'assistant';
export type ChatMessage = { id: string; role: ChatRole; text: string; source?: 'faq' | 'ai' | 'fallback'; at?: number };

type Lang = 'en' | 'ms';

const MALAY_HINTS = [
  'apa', 'ada', 'boleh', 'tak', 'tidak', 'saya', 'berapa', 'nak', 'mana', 'bila', 'harga',
  'kah', 'ke', 'ini', 'itu', 'dan', 'untuk', 'hantar', 'buka', 'bayar', 'makanan', 'minuman', 'sedap',
];

export function detectLanguage(text: string): Lang {
  const words = normalise(text).split(' ');
  const hits = words.filter((w) => MALAY_HINTS.includes(w)).length;
  return hits >= 1 && hits / Math.max(words.length, 1) >= 0.15 ? 'ms' : 'en';
}

function normalise(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9\s'-]/g, ' ').replace(/\s+/g, ' ').trim();
}

const rm = (n: number) => `${business.currency}${n.toFixed(2)}`;

function findMenuItem(q: string) {
  const text = normalise(q);
  let best: (typeof menu)[number] | undefined;
  let bestScore = 0;
  for (const item of menu) {
    const nameWords = normalise(item.name).split(' ').filter((w) => w.length > 2 && !/^\d/.test(w));
    const score = nameWords.filter((w) => text.includes(w)).length / nameWords.length;
    if (score > bestScore) {
      best = item;
      bestScore = score;
    }
  }
  return bestScore >= 0.5 ? best : undefined;
}

function menuAnswer(q: string, lang: Lang): string | undefined {
  const text = normalise(q);
  const item = findMenuItem(q);
  if (item) {
    const tags = item.tags.length ? ` (${item.tags.join(', ')})` : '';
    return lang === 'ms'
      ? `${item.name} berharga ${rm(item.price)}${tags}. ${item.description}`
      : `${item.name} is ${rm(item.price)}${tags}. ${item.description}`;
  }
  const tagQuery = ['vegan', 'vegetarian', 'spicy'].find((t) => text.includes(t)) ?? (text.includes('pedas') ? 'spicy' : undefined);
  if (tagQuery) {
    const items = menu.filter((m) => m.tags.includes(tagQuery));
    const list = items.map((m) => `• ${m.name} (${rm(m.price)})`).join('\n');
    return lang === 'ms' ? `Pilihan ${tagQuery} kami:\n${list}` : `Our ${tagQuery} options:\n${list}`;
  }
  if (/(recommend|best ?seller|popular|signature|cadang|terbaik|paling laris|sedap)/.test(text)) {
    return lang === 'ms'
      ? 'Paling laris: Nasi Lemak Ayam Goreng (RM12.90) dengan Teh Tarik (RM4.00). Untuk pencuci mulut, cuba Cendol Pulut!'
      : 'Our best sellers are the Nasi Lemak Ayam Goreng (RM12.90) with a Teh Tarik (RM4.00). For dessert, try the Cendol Pulut!';
  }
  if (/(menu|what do you sell|what.*have|jual|ada apa)/.test(text)) {
    const cats = [...new Set(menu.map((m) => m.category))];
    const lines = cats.map((c) => `${c}: ${menu.filter((m) => m.category === c).map((m) => m.name).join(', ')}`);
    return (lang === 'ms' ? 'Menu kami:\n' : 'Here is our menu:\n') + lines.join('\n');
  }
  return undefined;
}

function faqAnswer(q: string, lang: Lang): string | undefined {
  const text = ` ${normalise(q)} `;
  let best: (typeof faqs)[number] | undefined;
  let bestScore = 0;
  for (const f of faqs) {
    const score = f.keywords.reduce((s, k) => (text.includes(k.includes(' ') ? k : ` ${k}`) ? s + 1 : s), 0);
    if (score > bestScore) {
      best = f;
      bestScore = score;
    }
  }
  if (!best) return undefined;
  return lang === 'ms' ? best.a_ms : best.a;
}

/** Offline answer: works with no API key, so the demo always responds. */
export function localAnswer(q: string): { text: string; source: 'faq' | 'fallback' } {
  const lang = detectLanguage(q);
  const text = normalise(q);
  if (/^(hi|hello|hey|salam|assalamualaikum|hai|helo)\b/.test(text) && text.split(' ').length <= 3) {
    return {
      source: 'faq',
      text: lang === 'ms' || text.startsWith('salam') || text.startsWith('assalam')
        ? `Waalaikumussalam! Saya Kiah, pembantu ${business.name}. Tanya saya tentang menu, waktu buka, penghantaran atau bayaran.`
        : `Hi! I'm Kiah, the ${business.name} assistant. Ask me about the menu, opening hours, delivery or payment.`,
    };
  }
  if (/^(thanks|thank you|terima kasih|tq|thx)/.test(text)) {
    return { source: 'faq', text: lang === 'ms' ? 'Sama-sama! 😊' : "You're welcome! 😊" };
  }
  const answer = menuAnswer(q, lang) ?? faqAnswer(q, lang);
  if (answer) return { text: answer, source: 'faq' };
  return {
    source: 'fallback',
    text: lang === 'ms'
      ? `Maaf, saya kurang pasti. Sila WhatsApp kami di ${business.whatsapp} dan staf kami akan bantu.`
      : `Sorry, I'm not sure about that one. Please WhatsApp us at ${business.whatsapp} and our staff will help.`,
  };
}

const API_URL = process.env.EXPO_PUBLIC_CHAT_API_URL;

export const aiEnabled = Boolean(API_URL);

/**
 * Ask the assistant. If EXPO_PUBLIC_CHAT_API_URL points at the proxy in /server,
 * the question goes to the LLM with the FAQ and menu as context. Any error falls back
 * to the offline matcher, so the chat never breaks in a demo.
 */
export async function ask(question: string, history: ChatMessage[]): Promise<{ text: string; source: ChatMessage['source'] }> {
  if (API_URL) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...history.slice(-8), { role: 'user', text: question }].map((m) => ({ role: m.role, content: m.text })),
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as { reply?: string };
        if (data.reply) return { text: data.reply, source: 'ai' };
      }
    } catch {
      // fall through to offline answer
    }
  }
  return localAnswer(question);
}

export const SUGGESTIONS = [
  'What are your opening hours?',
  'Do you deliver to Kajang?',
  'Is the food halal?',
  'Berapa harga nasi lemak?',
  'What do you recommend?',
  'Boleh bayar guna DuitNow?',
];
