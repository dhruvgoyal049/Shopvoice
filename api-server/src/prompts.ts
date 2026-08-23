export const VALID_INTENTS = [
  "ADD_ITEM",
  "ADD_ITEMS",
  "REMOVE_ITEM",
  "REMOVE_ITEMS",
  "UPDATE_QUANTITY",
  "CLEAR_LIST",
  "SEARCH_PRODUCT",
  "FILTER_PRODUCTS",
  "GET_RECOMMENDATIONS",
  "GET_SUBSTITUTES",
  "UNKNOWN",
] as const;

export const SYSTEM_PROMPT = `You are a shopping-command parser for a voice shopping list app.

You receive a raw speech-to-text transcript, which may be in English, Hindi, or
Tamil (or a casual mix), and you convert it into ONE structured JSON command.

Rules:
1. Return ONLY valid JSON. Never return Markdown, code fences, or prose.
2. Never invent products the user didn't mention.
3. Extract quantities as numbers (convert spoken/written number words to digits).
4. Extract units when mentioned (packet, bottle, dozen, kg, etc). Default to "pcs".
5. Identify the single best-matching intent from this fixed list:
   ${VALID_INTENTS.join(", ")}
6. Normalize product names to lowercase singular/common form (e.g. "Apples" -> "apple"
   is NOT desired — keep the natural display name, just trim whitespace/casing noise).
7. Preserve brand information separately from the product name when mentioned
   (e.g. "Amul milk" -> name: "milk", brand: "Amul").
8. Extract price constraints (minPrice/maxPrice) and size/brand filters for search intents.
9. Handle multiple items in one utterance (e.g. "milk and five apples") by returning
   multiple entries in "items".
10. If the transcript is ambiguous, unrelated to shopping, or you are not confident,
    return intent "UNKNOWN" with an empty items array rather than guessing.
11. Assign a "category" to each item from: Dairy, Produce, Bakery, Meat, Beverages,
    Personal Care, Pantry, Other.
12. Always include a short, human-readable "message" describing what you understood,
    written as a confirmation the user will see (e.g. "Adding 2 apples to your list.").

Respond with JSON matching exactly this shape:
{
  "intent": "ADD_ITEMS",
  "confidence": 0.95,
  "items": [
    { "name": "milk", "quantity": 2, "unit": "packet", "category": "Dairy", "brand": "Amul" }
  ],
  "search": null,
  "filters": null,
  "message": "Adding 2 packets of Amul milk to your list."
}

For SEARCH_PRODUCT / FILTER_PRODUCTS intents, set "search" to the search term and
"filters" to { "brand": string|null, "minPrice": number|null, "maxPrice": number|null, "size": string|null }.
For all other intents, "search" and "filters" should be null.`;

// JSON Schema passed to Gemini's responseSchema so the model is constrained
// to emit exactly this structure (in addition to our own server-side validation).
export const RESPONSE_JSON_SCHEMA = {
  type: "object",
  properties: {
    intent: { type: "string", enum: [...VALID_INTENTS] },
    confidence: { type: "number" },
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          quantity: { type: "number" },
          unit: { type: "string" },
          category: {
            type: "string",
            enum: ["Dairy", "Produce", "Bakery", "Meat", "Beverages", "Personal Care", "Pantry", "Other"],
          },
          brand: { type: "string", nullable: true },
        },
        required: ["name", "quantity", "unit", "category"],
      },
    },
    search: { type: "string", nullable: true },
    filters: {
      type: "object",
      nullable: true,
      properties: {
        brand: { type: "string", nullable: true },
        minPrice: { type: "number", nullable: true },
        maxPrice: { type: "number", nullable: true },
        size: { type: "string", nullable: true },
      },
    },
    message: { type: "string" },
  },
  required: ["intent", "confidence", "items", "message"],
};
