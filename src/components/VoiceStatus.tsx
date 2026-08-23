import { VOICE_STATUS_TEXT, SPEECH_LANGUAGES } from "../utils/constants";
import type { VoiceState } from "../types/shopping";
import { CheckCircle2, XCircle, Globe } from "lucide-react";

interface Props {
  state: VoiceState;
  transcript: string;
  interimTranscript: string;
  successMessage?: string;
  errorMessage?: string;
  lang: string;
  onLangChange: (lang: string) => void;
}

const HINTS: string[] = [
  '"Add 2 bottles of milk"',
  '"Remove apples"',
  '"Find toothpaste under ₹100"',
  '"Add Amul milk and 5 eggs"',
  '"Change apples to 3"',
  '"Clear my list"',
];

export function VoiceStatus({
  state,
  transcript,
  interimTranscript,
  successMessage,
  errorMessage,
  lang,
  onLangChange,
}: Props) {
  const displayText = interimTranscript || transcript;

  return (
    <div className="flex flex-col items-center gap-1.5 px-6 text-center min-h-[72px]">
      {/* Primary status text */}
      <p
        aria-live="polite"
        aria-atomic="true"
        className={`text-sm font-semibold flex items-center gap-1.5 transition-colors ${
          state === "error"
            ? "text-red-600"
            : state === "success"
            ? "text-emerald-600"
            : state === "listening"
            ? "text-red-500"
            : state === "processing"
            ? "text-amber-600"
            : "text-neutral-500"
        }`}
      >
        {state === "success" && (
          <CheckCircle2 className="w-4 h-4 shrink-0" />
        )}
        {state === "error" && (
          <XCircle className="w-4 h-4 shrink-0" />
        )}
        {state === "success"
          ? successMessage || "Done!"
          : state === "error"
          ? errorMessage || VOICE_STATUS_TEXT.error
          : VOICE_STATUS_TEXT[state]}
      </p>

      {/* Live transcript preview */}
      {displayText && state !== "success" && state !== "error" && (
        <p className="text-neutral-700 text-sm italic font-medium max-w-[280px] truncate animate-fadeIn">
          "{displayText}"
        </p>
      )}

      {/* Example hint when idle */}
      {state === "idle" && !displayText && (
        <p className="text-[11px] text-neutral-400">
          Try: {HINTS[Math.floor(Date.now() / 8000) % HINTS.length]}
        </p>
      )}

      {/* Language Selector */}
      {state === "idle" && (
        <div className="flex items-center gap-1 mt-1">
          <Globe className="w-3 h-3 text-neutral-400" />
          <select
            aria-label="Voice recognition language"
            value={lang}
            onChange={(e) => onLangChange(e.target.value)}
            className="text-[11px] text-neutral-500 bg-transparent border-none focus:outline-none focus:ring-0 cursor-pointer"
          >
            {SPEECH_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
