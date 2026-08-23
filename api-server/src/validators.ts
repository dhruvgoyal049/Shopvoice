import { VALID_INTENTS } from "./prompts";

export interface ParsedItem {
  name: string;
  quantity: number;
  unit: string;
  category: string;
  brand?: string | null;
}

export interface AICommandResponse {
  intent: (typeof VALID_INTENTS)[number];
  confidence: number;
  items: ParsedItem[];
  search: string | null;
  filters: {
    brand?: string | null;
    minPrice?: number | null;
    maxPrice?: number | null;
    size?: string | null;
  } | null;
  message: string;
}

const VALID_CATEGORIES = [
  "Dairy",
  "Produce",
  "Bakery",
  "Meat",
  "Beverages",
  "Personal Care",
  "Pantry",
  "Other",
];

function fallbackUnknown(message: string): AICommandResponse {
  return { intent: "UNKNOWN", confidence: 0, items: [], search: null, filters: null, message };
}

function isValidItem(value: unknown): value is ParsedItem {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.name === "string" &&
    v.name.trim().length > 0 &&
    v.name.length < 100 &&
    typeof v.quantity === "number" &&
    Number.isFinite(v.quantity) &&
    v.quantity > 0 &&
    v.quantity <= 999 &&
    typeof v.unit === "string" &&
    typeof v.category === "string" &&
    VALID_CATEGORIES.includes(v.category)
  );
}

/**
 * Parses and validates the raw text Gemini returned. Never throws — any
 * malformed, incomplete, or unexpected shape is coerced into a safe
 * UNKNOWN response instead of being trusted or crashing the function.
 * This is the boundary the spec requires: the LLM's output is untrusted
 * input right up until it passes every check here.
 */
export function validateAIResponse(rawText: string): AICommandResponse {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return fallbackUnknown("I couldn't understand that. Please try again.");
  }

  if (typeof parsed !== "object" || parsed === null) {
    return fallbackUnknown("I couldn't understand that. Please try again.");
  }

  const p = parsed as Record<string, unknown>;

  const intent = VALID_INTENTS.includes(p.intent as (typeof VALID_INTENTS)[number])
    ? (p.intent as (typeof VALID_INTENTS)[number])
    : "UNKNOWN";

  const confidence =
    typeof p.confidence === "number" && p.confidence >= 0 && p.confidence <= 1 ? p.confidence : 0;

  const items = Array.isArray(p.items) ? p.items.filter(isValidItem) : [];

  const search = typeof p.search === "string" ? p.search.slice(0, 200) : null;

  let filters: AICommandResponse["filters"] = null;
  if (typeof p.filters === "object" && p.filters !== null) {
    const f = p.filters as Record<string, unknown>;
    filters = {
      brand: typeof f.brand === "string" ? f.brand : null,
      minPrice: typeof f.minPrice === "number" ? f.minPrice : null,
      maxPrice: typeof f.maxPrice === "number" ? f.maxPrice : null,
      size: typeof f.size === "string" ? f.size : null,
    };
  }

  const message = typeof p.message === "string" && p.message.length > 0
    ? p.message.slice(0, 300)
    : "Okay.";

  // Low confidence with no actionable items is treated as UNKNOWN, even if
  // Gemini labeled it something else — this protects against overconfident
  // mislabeling causing an unwanted destructive action like CLEAR_LIST.
  if (confidence < 0.3 && intent !== "UNKNOWN") {
    return fallbackUnknown("I'm not sure what you meant. Please try again.");
  }

  // Intents that require items but received none are demoted to UNKNOWN.
  const itemIntents = ["ADD_ITEM", "ADD_ITEMS", "REMOVE_ITEM", "REMOVE_ITEMS", "UPDATE_QUANTITY"];
  if (itemIntents.includes(intent) && items.length === 0) {
    return fallbackUnknown("I couldn't identify an item in that. Please try again.");
  }

  return { intent, confidence, items, search, filters, message };
}
