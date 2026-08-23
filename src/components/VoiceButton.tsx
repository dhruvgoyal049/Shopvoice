import { Mic, MicOff, Loader2 } from "lucide-react";
import type { VoiceState } from "../types/shopping";

interface Props {
  state: VoiceState;
  isSupported: boolean;
  onPress: () => void;
}

const STATE_CONFIG = {
  idle: {
    bg: "bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200",
    icon: <Mic className="w-8 h-8 text-white" />,
    ring: false,
    spin: false,
  },
  listening: {
    bg: "bg-red-500 shadow-lg shadow-red-200",
    icon: <Mic className="w-8 h-8 text-white" />,
    ring: true,
    spin: false,
  },
  processing: {
    bg: "bg-amber-500 shadow-lg shadow-amber-200",
    icon: <Loader2 className="w-8 h-8 text-white animate-spin" />,
    ring: false,
    spin: true,
  },
  success: {
    bg: "bg-emerald-500 shadow-lg shadow-emerald-200",
    icon: <Mic className="w-8 h-8 text-white" />,
    ring: false,
    spin: false,
  },
  error: {
    bg: "bg-red-400 shadow-lg shadow-red-200",
    icon: <MicOff className="w-8 h-8 text-white" />,
    ring: false,
    spin: false,
  },
};

export function VoiceButton({ state, isSupported, onPress }: Props) {
  const isBusy = state === "processing";
  const cfg = STATE_CONFIG[state];

  return (
    <div className="relative flex items-center justify-center w-24 h-24">
      {/* Animated ripple rings when listening */}
      {cfg.ring && (
        <>
          <span className="absolute inset-0 rounded-full bg-red-400 opacity-30 animate-ping" />
          <span className="absolute inset-[-8px] rounded-full border-2 border-red-300 opacity-20 animate-ping [animation-delay:300ms]" />
        </>
      )}

      {/* Success ring */}
      {state === "success" && (
        <span className="absolute inset-[-4px] rounded-full border-2 border-emerald-400 opacity-50 animate-ping" />
      )}

      <button
        type="button"
        aria-label={
          !isSupported
            ? "Voice recognition unavailable"
            : state === "listening"
            ? "Stop voice input"
            : "Start voice input"
        }
        onClick={onPress}
        disabled={!isSupported || isBusy}
        className={`
          relative w-20 h-20 rounded-full flex items-center justify-center
          transition-all duration-200 active:scale-95
          disabled:opacity-50 disabled:cursor-not-allowed
          ${cfg.bg}
        `}
      >
        {cfg.icon}
      </button>
    </div>
  );
}
