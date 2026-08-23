import { onRequest } from "firebase-functions/v2/https";
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { callGemini } from "./gemini";
import { validateAIResponse } from "./validators";

initializeApp();

/**
 * Cloud Function HTTPS Trigger (v2)
 * Path: /parseVoiceCommand
 * Header: Authorization Bearer (Firebase ID token, supports anonymous authentications)
 * Body: { transcript: string }
 */
export const parseVoiceCommand = onRequest(
  {
    cors: "*",
    secrets: ["GEMINI_API_KEY"],
  },
  async (req: any, res: any) => {
    // Only accept POST requests
    if (req.method !== "POST") {
      res.status(405).send("Method Not Allowed");
      return;
    }

    const authHeader = req.headers.authorization;
    const idToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
    if (!idToken) {
      res.status(401).json({ error: "Missing Authorization bearer token" });
      return;
    }

    try {
      // Validate Firebase token
      await getAuth().verifyIdToken(idToken);
    } catch (err) {
      console.error("Token verification failed:", err);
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

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("GEMINI_API_KEY secret is not configured in Functions environment");
      res.status(500).json({ error: "Server configuration key missing" });
      return;
    }

    try {
      const rawText = await callGemini(transcript, apiKey);
      const command = validateAIResponse(rawText);
      res.status(200).json(command);
    } catch (err) {
      console.error("Processing error:", err);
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
);
