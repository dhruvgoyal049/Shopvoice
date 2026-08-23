import { useCallback, useEffect, useRef, useState } from "react";

// The Web Speech API types aren't in standard TS lib.dom yet, so we
// declare the minimal shape we actually use.
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: { transcript: string };
}
interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}
interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  const w = window as unknown as Record<string, unknown>;
  const Ctor = (w.SpeechRecognition || w.webkitSpeechRecognition) as
    | (new () => SpeechRecognitionLike)
    | undefined;
  return Ctor ?? null;
}

const ERROR_MESSAGES: Record<string, string> = {
  "no-speech": "I didn't catch that — please try again.",
  "audio-capture": "No microphone found. Please check your device.",
  "not-allowed": "Microphone access was denied. Please allow microphone permission and try again.",
  network: "Network error during speech recognition. Please check your connection.",
  aborted: "Voice input was cancelled.",
};

export function useSpeechRecognition(lang: string = "en-US") {
  const isSupported = getSpeechRecognitionCtor() !== null;

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    if (!isSupported) return;
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    const recognition = new Ctor();
    recognition.lang = lang;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
      setInterimTranscript("");
    };

    recognition.onresult = (event) => {
      let finalText = "";
      let interimText = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalText += result[0].transcript;
        } else {
          interimText += result[0].transcript;
        }
      }
      if (finalText) {
        setTranscript(finalText.trim());
        setInterimTranscript("");
      } else {
        setInterimTranscript(interimText);
      }
    };

    recognition.onerror = (event) => {
      setError(ERROR_MESSAGES[event.error] || "Something went wrong with voice recognition. Please try again.");
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      recognition.onstart = null;
      recognition.stop();
    };
  }, [lang, isSupported]);

  const startListening = useCallback(async () => {
    if (!isSupported || !recognitionRef.current || isListening) return;
    
    // Explicitly request microphone stream to trigger the browser's permission UI.
    // Sometimes Chrome's Web Speech API silently fails without triggering the prompt.
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Close the stream immediately as Web Speech API handles its own stream.
        stream.getTracks().forEach(t => t.stop());
      }
    } catch (err) {
      console.error("Microphone permission denied via getUserMedia:", err);
      setError("Microphone access was denied. Please allow microphone permission and try again.");
      return;
    }

    setTranscript("");
    setInterimTranscript("");
    setError(null);
    try {
      recognitionRef.current.start();
    } catch {
      // start() throws if already started — safe to ignore, onstart/onend manage state.
    }
  }, [isSupported, isListening]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const reset = useCallback(() => {
    setTranscript("");
    setInterimTranscript("");
    setError(null);
  }, []);

  return {
    transcript,
    interimTranscript,
    isListening,
    startListening,
    stopListening,
    error,
    isSupported,
    reset,
  };
}
