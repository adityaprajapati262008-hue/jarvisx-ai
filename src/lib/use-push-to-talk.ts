import { useCallback, useEffect, useRef, useState } from "react";
import { createRecognizer, type SpeechRecognition } from "@/lib/speech";

export type PTTState = {
  listening: boolean;
  interim: string;
  error: string | null;
  start: () => void;
  stop: () => void;
  toggle: () => void;
  supported: boolean;
};

function errorMessage(code: string): string {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone access denied. Allow mic permission in your browser, then try again.";
    case "no-speech":
      return "No speech detected. Try again and speak clearly.";
    case "audio-capture":
      return "No microphone found. Connect an input device and retry.";
    case "network":
      return "Speech service unreachable. Check your connection.";
    case "aborted":
      return "";
    default:
      return `Voice input error: ${code}`;
  }
}

export function usePushToTalk(opts: {
  onFinal: (text: string) => void;
  onInterim?: (text: string) => void;
  enabled?: boolean;
}): PTTState {
  const { onFinal, onInterim, enabled = true } = opts;
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<SpeechRecognition | null>(null);
  const finalsRef = useRef("");
  const interimRef = useRef("");
  const startedAtRef = useRef(0);
  const stopRequestedRef = useRef(false);
  const cbRef = useRef({ onFinal, onInterim });
  cbRef.current = { onFinal, onInterim };

  const [supported, setSupported] = useState(false);
  useEffect(() => {
    const w = window as unknown as {
      SpeechRecognition?: unknown;
      webkitSpeechRecognition?: unknown;
    };
    setSupported(!!(w.SpeechRecognition || w.webkitSpeechRecognition));
  }, []);

  const hardStop = useCallback(() => {
    const rec = recRef.current;
    if (!rec) return;
    try {
      rec.stop();
    } catch {
      /* ignore */
    }
  }, []);

  const stop = useCallback(() => {
    if (!recRef.current) return;
    stopRequestedRef.current = true;
    // Ignore accidental instant release (click instead of hold): keep listening
    // so the user can still speak; they can click again to stop.
    const held = Date.now() - startedAtRef.current;
    if (held < 400) return;
    hardStop();
  }, [hardStop]);

  const start = useCallback(() => {
    if (!enabled || recRef.current) return;
    setError(null);
    const rec = createRecognizer({ continuous: true, interim: true });
    if (!rec) {
      setError("Voice recognition is not supported in this browser. Try Chrome or Edge.");
      return;
    }
    recRef.current = rec;
    finalsRef.current = "";
    interimRef.current = "";
    stopRequestedRef.current = false;
    startedAtRef.current = Date.now();
    setInterim("");

    rec.onresult = (e) => {
      let partial = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        const txt = res[0].transcript;
        if (res.isFinal) finalsRef.current += txt + " ";
        else partial += txt;
      }
      interimRef.current = partial;
      setInterim(partial);
      cbRef.current.onInterim?.((finalsRef.current + partial).trim());
    };

    rec.onend = () => {
      recRef.current = null;
      setListening(false);
      const text = (finalsRef.current + interimRef.current).trim();
      finalsRef.current = "";
      interimRef.current = "";
      setInterim("");
      if (text) cbRef.current.onFinal(text);
    };

    rec.onerror = (e) => {
      const code = (e as { error?: string })?.error ?? "unknown";
      const msg = errorMessage(code);
      if (msg) setError(msg);
    };

    try {
      rec.start();
      setListening(true);
    } catch {
      recRef.current = null;
      setListening(false);
      setError("Could not start voice input. Try again.");
    }
  }, [enabled]);

  const toggle = useCallback(() => {
    if (recRef.current) hardStop();
    else start();
  }, [hardStop, start]);

  useEffect(
    () => () => {
      try {
        recRef.current?.abort();
      } catch {
        /* ignore */
      }
    },
    [],
  );

  return { listening, interim, error, start, stop, toggle, supported };
}
