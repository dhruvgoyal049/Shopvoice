# ShopVoice 🛒🎙️

> **AI-Powered Voice Command Shopping Assistant**  
> A production-grade mobile web app that turns natural speech into a smart, organised shopping list.

![ShopVoice Banner](https://img.shields.io/badge/ShopVoice-AI%20%2B%20Voice-059669?style=for-the-badge&logo=firebase&logoColor=white)
![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript)
![Firebase](https://img.shields.io/badge/Firebase-Firestore%20%2B%20Functions-FFCA28?style=flat-square&logo=firebase)
![Gemini](https://img.shields.io/badge/Gemini-1.5%20Flash-4285f4?style=flat-square&logo=google)

---

## Overview

ShopVoice lets users build and manage a grocery shopping list entirely by voice.  
The user speaks a command; the browser's Speech Recognition API captures it; a Firebase Cloud Function forwards the transcript to Google Gemini, which returns a validated structured JSON "command"; the app executes that command against a real-time Firestore database.

**The Gemini API key is never exposed to the browser.**

---

## Features

| Feature | Details |
|---|---|
| 🎙️ **Voice input** | Web Speech API · continuous single-utterance mode |
| 🌍 **Multilingual** | English, Hindi, Tamil (selectable) |
| 🤖 **AI intent parsing** | Gemini 1.5 Flash via Firebase Cloud Function |
| ➕ **Add items** | Single or batch — "Add 2 packets of Amul milk and 5 apples" |
| ➖ **Remove / update** | "Remove bread" · "Change apples to 3" |
| 🔍 **Voice search** | "Find toothpaste under ₹100" · auto-jumps to Catalog tab |
| 📋 **Smart categories** | AI assigns Dairy / Produce / Bakery / Meat / Beverages / Personal Care / Pantry |
| ✅ **Mark as purchased** | Tracks history which feeds recommendations |
| 💡 **AI recommendations** | Frequency, co-occurrence, seasonal suggestions with plain-text explanations |
| 🔄 **Substitutes** | Alternative products shown per catalog item |
| 🗂️ **Purchase history** | Real-time log; feeds the recommendation engine |
| 🔒 **Secure backend** | Cloud Function verifies Firebase ID token before calling Gemini |
| 📱 **Mobile-first** | Responsive; bottom nav; single-handed usable |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend framework | React 19 + TypeScript 6 |
| Build tool | Vite 8 |
| Styling | Tailwind CSS v4 |
| Icons | Lucide React |
| Voice API | Web Speech API (`SpeechRecognition`) |
| AI/NLP | Google Gemini 1.5 Flash (server-side only) |
| Backend | Firebase Cloud Functions v2 (Node 20) |
| Database | Cloud Firestore |
| Auth | Firebase Authentication (anonymous sign-in) |
| Hosting | Firebase Hosting |
| Fonts | Inter (Google Fonts) |

---

## Architecture

```
Browser
  │ Speech API (Web Speech Recognition)
  ▼
Firebase Auth (anonymous ID token)
  │
  ▼ POST /api/parseVoiceCommand (HTTP)
Firebase Cloud Function (parseVoiceCommand)
  │ reads secret GEMINI_API_KEY
  ▼
Google Gemini 1.5 Flash API
  │ returns raw JSON text
  ▼
Server-side JSON Schema Validation
  │ coerces bad output → UNKNOWN
  ▼
Structured AICommandResponse
  │
  ▼ back to browser
React State Machine (VoiceState)
  │ dispatches to...
Firestore (users/{uid}/shoppingItems / shoppingHistory)
  │
  ▼ onSnapshot (real-time)
React UI update
```

The most important security boundary is the Cloud Function.  
The browser sends a raw transcript + Firebase ID token.  
The function verifies the token, calls Gemini, validates the output, and returns structured JSON.  
The Gemini API key only ever lives inside Function environment secrets.

---

## Project Structure

```
shopvoice-stage4b/
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── Header.tsx
│   │   ├── VoiceButton.tsx
│   │   ├── VoiceStatus.tsx
│   │   ├── ShoppingList.tsx
│   │   ├── ShoppingItem.tsx
│   │   ├── CategorySection.tsx
│   │   ├── SearchBar.tsx
│   │   ├── ProductCard.tsx
│   │   ├── RecommendationCard.tsx
│   │   ├── EmptyState.tsx
│   │   ├── LoadingState.tsx
│   │   └── ErrorMessage.tsx
│   ├── pages/              # Tab-level page components
│   │   ├── Home.tsx        # Shopping list + recommendations
│   │   ├── Search.tsx      # Product catalog browser
│   │   └── History.tsx     # Purchase history log
│   ├── hooks/
│   │   ├── useSpeechRecognition.ts
│   │   ├── useShoppingList.ts
│   │   ├── useRecommendations.ts
│   │   └── useAuth.ts
│   ├── services/
│   │   ├── firebase.ts     # Firebase SDK initialisation
│   │   ├── shoppingService.ts   # Firestore CRUD
│   │   └── aiService.ts    # Calls Cloud Function
│   ├── data/
│   │   └── products.ts     # Mock product catalog (test data)
│   ├── types/
│   │   ├── shopping.ts
│   │   ├── product.ts
│   │   └── ai.ts
│   └── utils/
│       ├── constants.ts
│       ├── formatters.ts
│       └── validators.ts
├── functions/              # Firebase Cloud Functions
│   └── src/
│       ├── index.ts        # HTTPS trigger (parseVoiceCommand)
│       ├── gemini.ts       # Gemini API client
│       ├── prompts.ts      # System prompt + JSON schema
│       └── validators.ts   # AI output validation
├── firebase.json
├── firestore.rules         # User-scoped security rules
├── .env.example
└── README.md
```

---

## Setup

### Prerequisites
- Node.js 20+
- Firebase CLI: `npm install -g firebase-tools`
- A Google account

### 1. Clone & install

```bash
git clone <your-repo-url>
cd shopvoice-stage4b
npm install
cd functions && npm install && cd ..
```

### 2. Create `.env`

```bash
cp .env.example .env
```

Fill in your Firebase project values (see [Firebase Setup](#firebase-setup) below).

---

## Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com) → **Add project**
2. Enable **Anonymous Authentication**: Authentication → Sign-in methods → Anonymous → Enable
3. Create a **Firestore database** in production mode (us-central1 recommended)
4. Register a **Web App** and copy the config into your `.env`
5. (Blaze plan required for Functions) Upgrade to Blaze

Deploy Firestore security rules:
```bash
firebase deploy --only firestore:rules
```

---

## Gemini Setup

> The Gemini API key is a **server-side secret only**.

1. Get an API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Set it as a Firebase Functions secret:
   ```bash
   firebase functions:secrets:set GEMINI_API_KEY
   # Paste your key when prompted
   ```
3. Verify: `firebase functions:secrets:access GEMINI_API_KEY`

**Never put the key in any `VITE_` env variable** — Vite inlines those into the browser bundle.

---

## Environment Variables

| Variable | Where | Description |
|---|---|---|
| `VITE_FIREBASE_API_KEY` | `.env` | Firebase Web SDK key (safe on client) |
| `VITE_FIREBASE_AUTH_DOMAIN` | `.env` | Firebase Auth domain |
| `VITE_FIREBASE_PROJECT_ID` | `.env` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | `.env` | Firestore storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `.env` | FCM sender ID |
| `VITE_FIREBASE_APP_ID` | `.env` | Firebase App ID |
| `VITE_API_BASE_URL` | `.env` | API origin. **Leave empty in production** (Firebase Hosting rewrite handles it). Use `http://127.0.0.1:5001/<proj>/us-central1` for the emulator. |
| `GEMINI_API_KEY` | Functions secret | Gemini API key — **server only, never in .env** |

---

## Running Locally

```bash
# Terminal 1 — Vite dev server
npm run dev

# Terminal 2 — Functions emulator (optional but needed for AI features)
cd functions && npm run build
firebase emulators:start --only functions,firestore,auth
```

When using the emulator, set in `.env`:
```
VITE_API_BASE_URL=http://127.0.0.1:5001/shopvoice-5bd3f/us-central1
```

Voice recognition **requires Chrome or Edge** and a secure origin (`https://` or `localhost`).

---

## Deployment

```bash
# 1. Build the React app
npm run build

# 2. Build the Cloud Functions
cd functions && npm run build && cd ..

# 3. Deploy everything
firebase deploy
```

Firebase Hosting rewrites `/api/parseVoiceCommand` to the Cloud Function automatically via `firebase.json`.

---

## Testing

### Voice Scenarios
| Command | Expected intent |
|---|---|
| "Add milk" | `ADD_ITEM` |
| "Add 2 packets of milk and 5 apples" | `ADD_ITEMS` |
| "Remove bread" | `REMOVE_ITEM` |
| "Change apples to 3" | `UPDATE_QUANTITY` |
| "Clear my list" | `CLEAR_LIST` |
| "Find toothpaste under 100 rupees" | `SEARCH_PRODUCT` with `maxPrice: 100` |
| "दो सेब जोड़ो" (Hindi) | `ADD_ITEM` — apples × 2 |
| "இரண்டு ஆப்பிள் சேர்க்கவும்" (Tamil) | `ADD_ITEM` — apples × 2 |

### Test Checklist
- [ ] Add single item by voice
- [ ] Add multiple items in one utterance
- [ ] Remove item by voice
- [ ] Update quantity by voice
- [ ] Voice search with price filter navigates to Catalog tab
- [ ] Mark item as purchased → history entry created
- [ ] Recommendation appears after ≥1 purchase
- [ ] Substitute chips visible on ProductCard
- [ ] Seasonal items appear in recommendations
- [ ] Unsupported browser shows graceful error

---

## Firestore Schema

```
users/{userId}
  ├── shoppingItems/{itemId}
  │     name, normalizedName, quantity, unit, category,
  │     brand, purchased, createdAt, updatedAt
  │
  ├── shoppingHistory/{historyId}
  │     name, normalizedName, quantity, category, purchasedAt
  │
  └── preferences/profile        (reserved for future use)

products/{productId}             (read-only reference data, optional)
```

---

## AI/NLP Approach

1. Browser captures raw transcript (SpeechRecognition API)
2. Transcript is POSTed to the Cloud Function with a Firebase ID token
3. Cloud Function verifies the token, then calls **Gemini 1.5 Flash** with:
   - A **system prompt** that defines 10 parsing rules (quantity extraction, brand separation, multilingual understanding, price filter extraction, etc.)
   - A **JSON schema** passed to `responseSchema` to constrain Gemini's output format
4. The raw JSON text is validated against our `AICommandResponse` type; any malformed/low-confidence result is coerced to `UNKNOWN`
5. The validated command is returned to the browser

This architecture means we never hard-code language-specific string matching. The LLM understands free-form utterances in any supported language.

---

## Recommendation System

The `useRecommendations` hook runs three passes:

| Signal | Logic |
|---|---|
| **Purchase frequency** | If item was bought N times with average interval D days, and last purchase was ≥ D days ago → recommend |
| **Co-occurrence** | Groups history entries purchased within 5 minutes into "trips". If item X is on the current list and Y was in the same trip, recommend Y. |
| **Seasonal** | Products flagged `seasonal: true` with `season` matching the current calendar season (Winter / Summer / Monsoon) are surfaced with a contextual explanation. |

Recommendations include plain-language reasons so the user always understands *why* something is suggested.

---

## Security

- **Gemini key** is a Firebase Functions secret — never in source code or browser bundle
- **Firestore rules** enforce `request.auth.uid == userId` — users can only read/write their own data
- **Cloud Function** verifies every Firebase ID token before calling Gemini
- **AI output validation** — every Gemini response is schema-validated; invalid structures become `UNKNOWN` without crashing
- **`.env` gitignored** — real keys never committed
- **Product catalog** is write-protected in Firestore rules (`allow write: if false`)

---

## Known Limitations

- Voice recognition requires Chrome, Edge, or Safari (Web Speech API availability)
- Speech recognition works best in a quiet environment
- The product catalog is mock/test data — not connected to real inventory
- Gemini API requires a paid key (free tier available via Google AI Studio)
- Firebase Functions require the Blaze billing plan (no charge at low usage levels)
- Recommendation engine uses local heuristics, not a trained ML model

---

## Future Improvements

- [ ] Google Sign-In (in addition to anonymous auth)
- [ ] Shared lists (multi-user collaboration)
- [ ] Barcode scanner to add items
- [ ] Real product catalogue integration (Open Food Facts API)
- [ ] Push notifications for recurring purchases
- [ ] Offline support via Firestore persistence
- [ ] Price comparison across stores

---

## Demo

Voice + AI demo running on Firebase Hosting:  
🌐 **[https://shopvoice-5bd3f.web.app](https://shopvoice-5bd3f.web.app)**

---

## License

MIT — built as a software engineer technical assessment.
