// Minimal AI proxy for the Kopi Kita assistant. Keeps the API key off the phone.
// Works with any OpenAI-compatible Chat Completions endpoint (OpenAI, OpenRouter, Groq, etc.).
//
//   OPENAI_API_KEY=sk-...  OPENAI_MODEL=<model-name>  node server/chat-proxy.mjs
//
// Optional: OPENAI_BASE_URL (default https://api.openai.com/v1), PORT (default 8787),
// ALLOWED_ORIGIN (default *).
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const business = read('../src/data/business.json');
const menu = read('../src/data/menu.json');
const faqs = read('../src/data/faq.json');

const { OPENAI_API_KEY, OPENAI_MODEL } = process.env;
const BASE_URL = process.env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1';
const PORT = Number(process.env.PORT ?? 8787);
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? '*';

if (!OPENAI_API_KEY || !OPENAI_MODEL) {
  console.error('Set OPENAI_API_KEY and OPENAI_MODEL before starting the proxy.');
  process.exit(1);
}

const SYSTEM_PROMPT = `You are the friendly customer assistant for ${business.name}, a small Malaysian kopitiam.
Answer ONLY from the facts below. If the answer is not in the facts, say you're not sure and ask the customer to WhatsApp ${business.whatsapp}.
Reply in the customer's language (Bahasa Melayu or English, Manglish is fine). Keep answers under 80 words. Prices are in RM.
Never invent promotions, prices or menu items. Never ask for card numbers or passwords.

BUSINESS: ${JSON.stringify(business)}
MENU: ${JSON.stringify(menu.map(({ name, category, price, description, tags }) => ({ name, category, price, description, tags })))}
FAQ: ${JSON.stringify(faqs.map(({ q, a }) => ({ q, a })))}`;

// Tiny in-memory rate limit: 20 requests per minute per IP.
const hits = new Map();
const limited = (ip) => {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 20;
};

const send = (res, status, body) => {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  });
  res.end(JSON.stringify(body));
};

createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, {});
  if (req.method !== 'POST' || req.url !== '/chat') return send(res, 404, { error: 'Not found' });
  if (limited(req.socket.remoteAddress)) return send(res, 429, { error: 'Too many requests' });

  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 20_000) return send(res, 413, { error: 'Too large' });
  }

  let messages;
  try {
    messages = JSON.parse(raw).messages
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 1000) }));
    if (!messages.length) throw new Error('empty');
  } catch {
    return send(res, 400, { error: 'Bad request' });
  }

  try {
    const r = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${OPENAI_API_KEY}` },
      body: JSON.stringify({ model: OPENAI_MODEL, messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages], temperature: 0.3, max_tokens: 250 }),
    });
    if (!r.ok) {
      console.error('Upstream error', r.status, await r.text());
      return send(res, 502, { error: 'Upstream error' });
    }
    const data = await r.json();
    return send(res, 200, { reply: data.choices?.[0]?.message?.content?.trim() ?? '' });
  } catch (err) {
    console.error(err);
    return send(res, 502, { error: 'Upstream unreachable' });
  }
}).listen(PORT, () => console.log(`Kopi Kita chat proxy on http://localhost:${PORT}/chat`));
