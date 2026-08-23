export const CATEGORIES = [
  "Dairy",
  "Produce",
  "Bakery",
  "Meat",
  "Beverages",
  "Personal Care",
  "Pantry",
  "Other",
] as const;

export const CATEGORY_ORDER: Record<string, number> = {
  Dairy: 0,
  Produce: 1,
  Bakery: 2,
  Meat: 3,
  Beverages: 4,
  "Personal Care": 5,
  Pantry: 6,
  Other: 7,
};

export const SPEECH_LANGUAGES = [
  { code: "en-US", label: "English" },
  { code: "hi-IN", label: "Hindi" },
  { code: "ta-IN", label: "Tamil" },
] as const;

export const VOICE_STATUS_TEXT: Record<string, string> = {
  idle: "Tap to speak",
  listening: "Listening...",
  processing: "Understanding your request...",
  success: "",
  error: "Sorry, I couldn't understand that. Please try again.",
};
