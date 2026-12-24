'use client';

import { useState, useRef, useEffect, useSyncExternalStore, KeyboardEvent } from 'react';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  initialValue?: string;
}

// Minimal typing for the Web Speech API (not in the default TS lib).
interface SpeechRecognitionEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}
interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((e: SpeechRecognitionEvent) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

// Chrome and Edge have it; Firefox and most Safari versions don't.
function speechCtor(): SpeechRecognitionCtor | null {
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}
const never = () => () => {};

export default function ChatInput({ onSend, disabled, initialValue = '' }: ChatInputProps) {
  const [value, setValue] = useState(initialValue);
  const [listening, setListening] = useState(false);
  const voiceSupported = useSyncExternalStore(never, () => speechCtor() !== null, () => false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const baseRef = useRef('');

  useEffect(() => () => recognitionRef.current?.stop(), []);

  const resize = () => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight + 4, 144)}px`;
  };

  useEffect(resize, [value]);

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    recognitionRef.current?.stop();
    onSend(trimmed);
    setValue('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleListening = () => {
    const Ctor = speechCtor();
    if (disabled || !Ctor) return;
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const rec = new Ctor();
    rec.lang = 'en-US';
    rec.continuous = false;
    rec.interimResults = true;
    baseRef.current = value ? value.trimEnd() + ' ' : '';
    rec.onresult = (e) => {
      let transcript = '';
      for (let i = 0; i < e.results.length; i++) {
        transcript += e.results[i][0].transcript;
      }
      setValue(baseRef.current + transcript);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  };

  return (
    <div className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      {listening && (
        <div className="mb-2 flex items-center justify-center gap-2 text-red">
          <span className="flex h-4 items-end gap-0.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className="sound-bar w-1 rounded-full bg-red"
                style={{ height: '20%', animationDelay: `${i * 0.12}s` }}
              />
            ))}
          </span>
          <span className="font-bold">Listening</span>
        </div>
      )}

      <div className="flex items-end gap-2">
        <textarea
          ref={ref}
          rows={1}
          aria-label="Message Pheebemi"
          placeholder={listening ? 'Speak now, in English' : 'English or Jenjo'}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          className="min-w-0 flex-1 resize-none rounded-2xl border-2 border-line bg-paper px-4 py-2 text-lg leading-8 placeholder:text-muted focus:border-cobalt focus:outline-none disabled:bg-mist"
        />

        {voiceSupported && (
          <button
            onClick={toggleListening}
            disabled={disabled}
            aria-label={listening ? 'Stop listening' : 'Speak in English'}
            title="Speak in English"
            className={`grid h-[3.25rem] w-[3.25rem] shrink-0 place-items-center rounded-2xl transition-colors disabled:opacity-50 ${
              listening ? 'bg-red text-white' : 'bg-cobalt-soft text-cobalt hover:bg-line'
            }`}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
              <path d="M5 11a7 7 0 0 0 14 0M12 18v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        )}

        <button
          onClick={handleSend}
          disabled={disabled || !value.trim()}
          aria-label="Send message"
          className="grid h-[3.25rem] w-[3.25rem] shrink-0 place-items-center rounded-2xl bg-cobalt text-white transition-colors hover:bg-cobalt-deep disabled:bg-line disabled:text-muted"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 20V5m0 0-6.5 6.5M12 5l6.5 6.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
