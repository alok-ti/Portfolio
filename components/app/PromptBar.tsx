"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { ArrowUp, Mic, Square } from "lucide-react";

const EASE_ENTER = [0.22, 1, 0.36, 1] as const;

interface PromptBarProps {
  onSubmit: (text: string) => void;
  /** While a query is loading, duplicate submissions are disabled. */
  busy?: boolean;
}

/** Minimal Web Speech API surface (vendor-prefixed in some browsers). */
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: {
    results: ArrayLike<ArrayLike<{ transcript: string }>>;
  }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

/**
 * PromptBar — pill-shaped conversational input with a circular send
 * button and optional voice dictation (Web Speech API, feature-detected).
 * Enter submits; the field clears right after submit; empty input is
 * ignored; duplicate submissions are disabled while loading.
 */
export default function PromptBar({ onSubmit, busy = false }: PromptBarProps) {
  const [value, setValue] = useState("");
  const [listening, setListening] = useState(false);
  const [speechReady, setSpeechReady] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    const speechWindow = window as SpeechWindow;
    const Recognition =
      speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (Recognition) setSpeechReady(true);
    return () => {
      recognitionRef.current?.stop();
      recognitionRef.current = null;
    };
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const text = value.trim();
    if (!text || busy) return;
    setValue("");
    onSubmit(text);
  };

  const toggleVoice = () => {
    const speechWindow = window as SpeechWindow;
    const Recognition =
      speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Recognition) return;

    if (listening) {
      recognitionRef.current?.stop();
      return;
    }

    const recognition = new Recognition();
    recognition.lang = "en-IN";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i += 1) {
        transcript += event.results[i]?.[0]?.transcript ?? "";
      }
      setValue(transcript);
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_ENTER, delay: 0.3 }}
      onSubmit={submit}
      role="search"
      aria-label="Ask me anything"
      className="mx-auto flex w-full max-w-xl items-center gap-2 rounded-full border border-hairline bg-glass p-1.5 shadow-[0_4px_20px_rgba(0,0,0,0.05)] backdrop-blur-[16px] transition-colors duration-ui focus-within:border-accent/50"
    >
      <input
        type="text"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={listening ? "Listening..." : "Ask me anything..."}
        aria-label="Ask me anything"
        className="min-h-[44px] flex-1 rounded-full bg-transparent px-4 text-[15px] text-ink placeholder:text-muted focus:outline-none"
      />
      {speechReady ? (
        <button
          type="button"
          onClick={toggleVoice}
          aria-label={listening ? "Stop voice input" : "Start voice input"}
          aria-pressed={listening}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-hairline transition-all duration-micro hover:scale-105 active:scale-95 ${
            listening
              ? "voice-pulse bg-rose-500 text-white"
              : "bg-elevated text-muted hover:text-ink"
          }`}
        >
          {listening ? <Square size={15} aria-hidden="true" /> : <Mic size={17} aria-hidden="true" />}
        </button>
      ) : null}
      <button
        type="submit"
        aria-label="Send prompt"
        disabled={busy}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-white transition-transform duration-micro hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
      >
        <ArrowUp size={18} aria-hidden="true" />
      </button>
    </motion.form>
  );
}
