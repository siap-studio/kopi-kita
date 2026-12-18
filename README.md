# Kopi Kita: ordering app with an AI FAQ assistant

A portfolio demo built with **React Native + Expo (SDK 58, Expo Router, TypeScript)**. Kopi Kita is a fictional Malaysian kopitiam. Customers browse the menu, order for pickup or delivery, track their order, and ask a bilingual (English / Bahasa Melayu) assistant about hours, delivery, payment, halal status and prices.

**[Try the live web demo →](https://siap-studio.github.io/kopi-kita/)** No install, runs in your browser. The assistant works offline from the FAQ, so no API key is needed.

| Menu | Bag | Checkout | Order tracking | Ask Kiah |
|---|---|---|---|---|
| ![](docs/screens/1-menu.png) | ![](docs/screens/3-bag.png) | ![](docs/screens/4b-checkout.png) | ![](docs/screens/5-order-tracking.png) | ![](docs/screens/7-assistant-chat.png) |

## Design

A printed-kopitiam look rather than a generic template: cream paper background, teh tarik caramel and espresso brown with butter-yellow and sambal-red accents (palettes are switchable in `src/lib/theme.ts`), **Fraunces** serif headings with italic Malay subtitles, and **Inter** for UI text. Menu items carry printed menu numbers and tinted tiles, prices use tabular figures, and receipts use dashed rules. No emoji in the interface, with icons from Ionicons throughout.

## Features

- **Menu**: time-of-day greeting in Malay, live open/closed status, house favourites carousel, search, category filters, dietary tags, inline quantity stepper, floating bag bar, haptics on native
- **Bag**: persists between launches (AsyncStorage), free-delivery progress bar, line editing, clear all
- **Checkout**: numbered steps, pickup/delivery option cards with live ETA and fee, per-field validation (Malaysian mobile numbers), loading state on submit
- **Order tracking**: status hero with ETA, vertical timeline with timestamps (pickup and delivery wording differ), receipt, WhatsApp deep link, cancel button with a live 3-minute countdown
- **Orders**: in-progress and past groups, one-tap "Order again"
- **Empty states** for bag, orders and search
- **Ask Kiah, the AI FAQ assistant**: avatar, grouped bubbles, timestamps, animated typing dots, answer-source labels (FAQ / AI / passed to staff), WhatsApp handoff button
  - Works **offline with no API key**: keyword + menu matcher, auto-detects Malay vs English, hands over to WhatsApp when unsure
  - Optional **LLM mode** through a small Node proxy (`server/chat-proxy.mjs`) so the API key never ships in the app. The menu and FAQ JSON are injected as grounding, answers are kept short, and it refuses to invent prices or promos
  - Falls back to offline answers if the AI call fails, so the chat never breaks
- One source of truth: `src/data/*.json` drives both the app and the AI prompt. Swap the JSON to reuse the app for any café, bakery or kedai

## Run it

```bash
npm install
npx expo start          # scan the QR code with Expo Go, or press w for web
npm test                # chatbot unit tests
npm run typecheck
```

### Turn on AI answers (optional)

```bash
OPENAI_API_KEY=sk-... OPENAI_MODEL=<model-name> npm run chat-server
# then in .env (copy from .env.example):
EXPO_PUBLIC_CHAT_API_URL=http://<your-computer-LAN-IP>:8787/chat
```

The proxy speaks the OpenAI-compatible Chat Completions API, so `OPENAI_BASE_URL` can point at OpenRouter, Groq or another compatible provider. It includes CORS, a request size cap and a simple per-IP rate limit.

## Project structure

```
src/app/            Expo Router screens: (tabs)/index, cart, orders, assistant; checkout; order/[id]
src/lib/bot.ts      Offline matcher + AI client with fallback
src/lib/store.tsx   Cart and orders state, persisted with AsyncStorage
src/data/           business.json, menu.json, faq.json
server/             Zero-dependency AI proxy (Node 18+)
tests/              Chatbot tests (node:test via tsx)
```

## Web demo

The live demo is a static Expo web export, deployed to GitHub Pages by `.github/workflows/deploy-web.yml` on every push to `main`. The base path is set by `experiments.baseUrl` in `app.json`. To build it yourself:

```bash
npx expo export --platform web --output-dir dist
```

## Build for stores

```bash
npx eas-cli@latest build --platform android --profile preview   # APK to share with clients
```

---
Built by Muhammad Syahmie Aiman. Available for freelance React Native / Expo apps, chatbots and small-business websites.
