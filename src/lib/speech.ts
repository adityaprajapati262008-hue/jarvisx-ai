import { getSettings } from "./settings";

export function speak(
  text: string,
  opts?: { force?: boolean; onStart?: () => void; onEnd?: () => void },
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const s = getSettings();
  if (!opts?.force && !s.tts) return;
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = s.ttsRate;
  utter.pitch = s.ttsPitch;
  if (s.ttsVoiceURI) {
    const v = window.speechSynthesis.getVoices().find((x) => x.voiceURI === s.ttsVoiceURI);
    if (v) utter.voice = v;
  }
  utter.onstart = () => opts?.onStart?.();
  utter.onend = () => opts?.onEnd?.();
  utter.onerror = () => opts?.onEnd?.();
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

type SRConstructor = new () => SpeechRecognition;
export interface SpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult:
    | ((e: {
        resultIndex: number;
        results: ArrayLike<{
          0: { transcript: string };
          isFinal: boolean;
          length: number;
        }> & { length: number };
      }) => void)
    | null;
  onend: (() => void) | null;
  onerror: ((e: unknown) => void) | null;
}

export function createRecognizer(opts?: {
  continuous?: boolean;
  interim?: boolean;
}): SpeechRecognition | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SRConstructor;
    webkitSpeechRecognition?: SRConstructor;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = "en-US";
  rec.continuous = opts?.continuous ?? false;
  rec.interimResults = opts?.interim ?? true;
  return rec;
}