import { useEffect, useState, useSyncExternalStore } from "react";

export type Settings = {
  voiceInput: boolean;
  tts: boolean;
  ttsVoiceURI: string | null;
  ttsRate: number;
  ttsPitch: number;
  particles: boolean;
  operator: string;
};

const KEY = "jarvisx_settings_v2";

export const defaultSettings: Settings = {
  voiceInput: true,
  tts: false,
  ttsVoiceURI: null,
  ttsRate: 1,
  ttsPitch: 1,
  particles: true,
  operator: "Operator",
};

let state: Settings = defaultSettings;
const listeners = new Set<() => void>();

function load() {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...defaultSettings, ...JSON.parse(raw) };
  } catch {/* ignore */}
}
load();

function emit() {
  listeners.forEach((l) => l());
}

export function getSettings(): Settings {
  return state;
}

export function setSettings(patch: Partial<Settings>) {
  state = { ...state, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {/* ignore */}
  emit();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function useSettings(): Settings {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => defaultSettings,
  );
}

export function useVoices(): SpeechSynthesisVoice[] {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const update = () => setVoices(window.speechSynthesis.getVoices());
    update();
    window.speechSynthesis.onvoiceschanged = update;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);
  return voices;
}
