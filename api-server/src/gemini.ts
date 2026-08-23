import { RESPONSE_JSON_SCHEMA, SYSTEM_PROMPT } from "./prompts";

const GEMINI_MODEL = "gemini-3.5-flash";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

export class GeminiError extends Error {}

/**
 * Sends a transcript to Gemini and returns the raw text of its JSON response.
 * Throws GeminiError on any network/API failure — callers must catch this
 * and turn it into a safe UNKNOWN response rather than letting it leak to the client.
 */
export async function callGemini(transcript: string, apiKey: string): Promise<string> {
  const response = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: transcript }] }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: RESPONSE_JSON_SCHEMA,
        temperature: 0.1,
      },
    }),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new GeminiError(`Gemini API error ${response.status}: ${body.slice(0, 300)}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new GeminiError("Gemini returned no content.");
  }
  return text;
}
