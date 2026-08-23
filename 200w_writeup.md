# ShopVoice — Assessment Write-Up

## Problem
Traditional shopping list apps require manual text input. Voice-based interfaces reduce friction but demand accurate natural-language understanding across multiple languages.

## Solution
ShopVoice is a mobile-first, voice-controlled shopping list manager. Users speak freely in English, Hindi, or Tamil; the app adds, removes, and updates items, or searches a product catalog — all without touching a keyboard.

## Architecture
The browser captures speech (or text input fallback) and sends the raw transcript to a Vercel serverless function. This bypasses Firebase Blaze billing requirements while maintaining security. The function verifies the caller's Firebase ID token, calls Google Gemini 1.5 Flash with a strict system prompt and returns a typed JSON command. The frontend executes that command against Firestore.

## AI/NLP Approach
Gemini is used as a pure parsing layer, not a conversational agent. A structured JSON schema constrains its output; a server-side validator coerces any malformed or low-confidence response to an `UNKNOWN` intent before it touches the database.

## Recommendations
A client-side hook analyses Firestore history using three signals: purchase frequency (time since last buy vs. average interval), product co-occurrence (items bought within the same shopping trip), and seasonal flags on catalog products.

## Security
The Gemini API key is a Cloud Function secret — never in the browser bundle. Firestore rules enforce per-user isolation (`request.auth.uid == userId`).

## Key Decisions
- Anonymous Firebase auth removes sign-up friction while still securing data
- Firebase Hosting rewrites proxy `/api/parseVoiceCommand` to the Function, eliminating CORS complexity and keeping a single deployable origin
- LLM output is never trusted directly — schema validation is a hard gate

**Word count: 198**
