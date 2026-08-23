import { auth } from "./firebase";
import type { AICommandResponse } from "../types/ai";

/**
 * Base URL of the parse API.
 *
 * LOCAL DEV  → set VITE_API_BASE_URL=http://localhost:5001/<project>/<region>
 *               in your .env.local (points at the Functions emulator).
 *
 * PRODUCTION → leave VITE_API_BASE_URL="" (empty string) in Vercel / Firebase
 *               Hosting env vars. The firebase.json rewrite rule then serves
 *               /api/parseVoiceCommand directly from the same origin, so the
 *               relative URL below just works.
 */
const RAW_API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "";
// Strip any trailing slash so we can always use `${API_BASE}/api/...`
const API_BASE = RAW_API_BASE.replace(/\/$/, "");

const FALLBACK_RESPONSE: AICommandResponse = {
  intent: "UNKNOWN",
  confidence: 0,
  items: [],
  search: null,
  filters: null,
  message: "Sorry, I couldn't reach the assistant. Please check your connection and try again.",
};

function localRegexParse(text: string): AICommandResponse {
  const norm = text.toLowerCase().trim();

  // CLEAR LIST
  if (/^clear(.*list)?$/i.test(norm)) {
    return {
      intent: "CLEAR_LIST",
      confidence: 1.0,
      items: [],
      search: null,
      filters: null,
      message: "I've cleared your shopping list.",
    };
  }

  // ADD ITEMS
  // matches: "add 2 apples", "buy milk", "get 5 bananas"
  const addMatch = /^(?:add|buy|get|i need)(?:\s+(some|a|an))?\s+(?:(\d+)\s+)?(.*)/i.exec(norm);
  if (addMatch && !/^remove/.test(norm)) {
    const qtyRaw = addMatch[2];
    const product = addMatch[3].trim();
    
    // Sometimes unit gets swept up, e.g. "2 bottles of water" -> qty 2, product "bottles of water". That's fine.
    const qtyNum = qtyRaw ? parseInt(qtyRaw, 10) : 1;
    
    if (product) {
      return {
        intent: "ADD_ITEM",
        confidence: 0.9,
        items: [{
          name: product,
          quantity: isNaN(qtyNum) ? 1 : qtyNum,
          unit: "",
          category: "Other",
        }],
        search: null,
        filters: null,
        message: `Added ${isNaN(qtyNum) ? 1 : qtyNum} ${product} to your list.`,
      };
    }
  }

  // REMOVE ITEMS
  const remMatch = /^(?:remove|delete|drop)\s+(?:(\d+)\s+)?(.*)/i.exec(norm);
  if (remMatch) {
    const product = remMatch[2].trim();
    if (product) {
      return {
        intent: "REMOVE_ITEM",
        confidence: 0.9,
        items: [{ name: product, quantity: 1, unit: "", category: "Other" }],
        search: null,
        filters: null,
        message: `Removed ${product} from your list.`,
      };
    }
  }

  // UPDATE QUANTITY
  const updMatch = /^(?:change|update)\s+(.*)\s+to\s+(\d+)/i.exec(norm);
  if (updMatch) {
    return {
      intent: "UPDATE_QUANTITY",
      confidence: 0.9,
      items: [{ name: updMatch[1].trim(), quantity: parseInt(updMatch[2], 10), unit: "", category: "Other" }],
      search: null,
      filters: null,
      message: `Updated ${updMatch[1]} to ${updMatch[2]}.`,
    }
  }

  // SEARCH CATALOG
  const searchMatch = /^(?:find|search for|show me)\s+(.*)/i.exec(norm);
  if (searchMatch) {
    return {
      intent: "SEARCH_PRODUCT",
      confidence: 0.9,
      items: [],
      search: searchMatch[1].trim(),
      filters: {},
      message: `Searching for ${searchMatch[1]}.`,
    };
  }

  return FALLBACK_RESPONSE;
}

/**
 * Sends the transcript to the parseVoiceCommand serverless function,
 * which calls Gemini server-side and validates its output before returning.
 * 
 * If the API is unreachable, times out, or fails, we use our local Regex fallback
 * to instantly handle add/remove commands locally.
 */
export async function parseVoiceCommand(transcript: string): Promise<AICommandResponse> {
  if (!transcript.trim()) return FALLBACK_RESPONSE;

  try {
    const user = auth.currentUser;
    if (!user) {
      console.warn("parseVoiceCommand: no authenticated user, trying local regex instead");
      return localRegexParse(transcript);
    }

    const idToken = await user.getIdToken();

    const response = await fetch(`${API_BASE}/api/parseVoiceCommand`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ transcript }),
    });

    if (!response.ok) {
      console.error(`parseVoiceCommand: API returned ${response.status}, triggering regex fallback`);
      return localRegexParse(transcript);
    }

    return (await response.json()) as AICommandResponse;
  } catch (err) {
    console.error("parseVoiceCommand: network/parse error, falling back to local regex:", err);
    return localRegexParse(transcript);
  }
}
