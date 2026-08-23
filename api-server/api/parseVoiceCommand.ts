import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getApps, initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { callGemini, GeminiError } from "../src/gemini";
import { validateAIResponse } from "../src/validators";

function getServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error("Missing FIREBASE_SERVICE_ACCOUNT_JSON env var");
  // Stored base64-encoded in Vercel so the multi-line JSON survives the env var UI cleanly.
  return JSON.parse(Buffer.from(raw, "base64").toString("utf-8"));
}

if (!getApps().length) {
  initializeApp({ credential: cert(getServiceAccount()) });
}

/**
 * POST /api/parseVoiceCommand
 * Header: Authorization: Bearer <Firebase ID token>
 * Body:   { transcript: string }
 *
 * This is the secure boundary between the browser and Gemini, replacing
 * the Firebase Cloud Function (which requires the Blaze billing plan
 * even at zero usage). The security properties are identical: the
 * Gemini key lives only in this server's environment variables, never
 * reaches the client, and every caller must present a valid Firebase
 * auth token (anonymous auth included) before Gemini is ever called.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", process.env.ALLOWED_ORIGIN || "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const authHeader = req.headers.authorization;
  const idToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!idToken) {
    res.status(401).json({ error: "Missing Authorization bearer token" });
    return;
  }

  try {
    await getAuth().verifyIdToken(idToken);
  } catch {
    res.status(401).json({ error: "Invalid or expired auth token" });
    return;
  }

  const transcript = typeof req.body?.transcript === "string" ? req.body.transcript.trim() : "";
  if (!transcript) {
    res.status(400).json({ error: "No transcript provided" });
    return;
  }
  if (transcript.length > 500) {
    res.status(400).json({ error: "Transcript too long" });
    return;
  }

  try {
    const rawText = await callGemini(transcript, process.env.GEMINI_API_KEY as string);
    res.status(200).json(validateAIResponse(rawText));
  } catch (err) {
    if (err instanceof GeminiError) {
      console.error("Gemini call failed:", err.message);
    } else {
      console.error("Unexpected error in parseVoiceCommand:", err);
    }
    // Never leak internal error details back to the client.
    res.status(200).json({
      intent: "UNKNOWN",
      confidence: 0,
      items: [],
      search: null,
      filters: null,
      message: "Sorry, I'm having trouble understanding right now. Please try again.",
    });
  }
}
