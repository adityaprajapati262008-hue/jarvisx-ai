import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Trash2,
  Loader2,
  Square,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { HudPanel } from "@/components/hud/HudPanel";
import { AICore } from "@/components/hud/AICore";
import { ThreadList } from "@/components/hud/ThreadList";
import { speak, stopSpeaking } from "@/lib/speech";
import { usePushToTalk } from "@/lib/use-push-to-talk";
import { setSettings, useSettings } from "@/lib/settings";
import {
  clearThreadMessages,
  ensureThread,
  saveMessages,
  welcomeMessage,
} from "@/lib/chat-threads";

export const Route = createFileRoute("/chat/$threadId")({
  head: () => ({
    meta: [
      { title: "JARVIS X — Neural Chat Session" },
      {
        name: "description",
        content:
          "Continue a saved JARVIS X conversation with streaming replies, push-to-talk voice input and speech playback.",
      },
      { property: "og:title", content: "JARVIS X — Neural Chat Session" },
      {
        property: "og:description",
        content:
          "Continue a saved JARVIS X conversation with streaming replies, push-to-talk voice input and speech playback.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChatRoute,
});

function ChatRoute() {
  const { threadId } = Route.useParams();
  return <ChatSession key={threadId} threadId={threadId} />;
}

function messageText(m: UIMessage): string {
  return m.parts
    .map((p) => (p.type === "text" ? p.text : ""))
    .join("")
    .trim();
}

function describeError(err: Error): { title: string; detail: string } {
  const raw = err.message || "";
  if (/429|rate limit/i.test(raw)) {
    return {
      title: "Uplink throttled",
      detail: "Too many requests in a short window. Wait a moment, then retry.",
    };
  }
  if (/402|credit/i.test(raw)) {
    return {
      title: "AI credits depleted",
      detail: "The workspace AI allowance is exhausted. Top up credits to resume JARVIS X.",
    };
  }
  if (/not configured/i.test(raw)) {
    return {
      title: "Neural core offline",
      detail: "The AI service is not configured for this app.",
    };
  }
  if (/failed to fetch|network|load failed/i.test(raw)) {
    return {
      title: "Connection lost",
      detail: "Could not reach the JARVIS X core. Check your connection and retry.",
    };
  }
  return {
    title: "Transmission failed",
    detail: raw || "The JARVIS X core did not respond. Retry the last transmission.",
  };
}

function ChatSession({ threadId }: { threadId: string }) {
  const settings = useSettings();
  const [initial] = useState<UIMessage[]>(() =>
    typeof window === "undefined" ? [welcomeMessage()] : ensureThread(threadId).messages,
  );
  const [input, setInput] = useState("");
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const spokenRef = useRef<Set<string>>(new Set());

  const { messages, sendMessage, status, stop, setMessages, error, regenerate } = useChat({
    id: threadId,
    messages: initial,
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  const haltSpeech = () => {
    stopSpeaking();
    setSpeakingId(null);
  };

  const playMessage = (id: string, text: string, force = false) => {
    speak(text, {
      force,
      onStart: () => setSpeakingId(id),
      onEnd: () => setSpeakingId((cur) => (cur === id ? null : cur)),
    });
  };

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  useEffect(() => {
    saveMessages(threadId, messages);
  }, [threadId, messages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, status]);

  useEffect(() => {
    if (status !== "ready" || !settings.tts) return;
    const last = messages[messages.length - 1];
    if (!last || last.role !== "assistant") return;
    if (spokenRef.current.has(last.id)) return;
    spokenRef.current.add(last.id);
    const text = messageText(last);
    if (text) playMessage(last.id, text, false);
  }, [messages, status, settings.tts]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [status, threadId]);

  const busy = status === "submitted" || status === "streaming";

  const submit = (text: string) => {
    if (!text.trim() || busy) return;
    haltSpeech();
    sendMessage({ text: text.trim() });
    setInput("");
  };

  const ptt = usePushToTalk({
    enabled: settings.voiceInput,
    onInterim: (text) => setInput(text),
    onFinal: (text) => {
      setInput("");
      submit(text);
    },
  });

  const clearHistory = () => {
    haltSpeech();
    clearThreadMessages(threadId);
    spokenRef.current.clear();
    setMessages([welcomeMessage()]);
  };

  const toggleAutoVoice = () => {
    const next = !settings.tts;
    setSettings({ tts: next });
    if (!next) haltSpeech();
  };

  const err = error ? describeError(error) : null;

  return (
    <div className="grid grid-cols-12 gap-4">
      <div className="col-span-12 space-y-4 lg:col-span-3">
        <HudPanel title="Channel">
          <div className="flex flex-col items-center gap-4 py-2">
            <AICore size={160} active={busy || ptt.listening || Boolean(speakingId)} />
            <div className="text-center">
              <div className="text-xs neon-text tracking-[0.25em]">JARVIS X</div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
                {busy
                  ? "Processing…"
                  : ptt.listening
                    ? "Listening…"
                    : speakingId
                      ? "Speaking…"
                      : err
                        ? "Link Degraded"
                        : "Neural Link Active"}
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={toggleAutoVoice}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.2em] transition-colors ${
                  settings.tts
                    ? "border-neon/60 bg-neon/15 neon-text"
                    : "border-muted-foreground/30 text-muted-foreground hover:border-neon/40 hover:text-foreground"
                }`}
                title="Toggle automatic voice reading"
              >
                {settings.tts ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
                Auto-Voice: {settings.tts ? "ON" : "OFF"}
              </button>
              {speakingId && (
                <button
                  type="button"
                  onClick={haltSpeech}
                  className="flex items-center gap-1.5 rounded-full border border-destructive/60 bg-destructive/15 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-destructive transition-colors hover:bg-destructive/25"
                  title="Stop speaking"
                >
                  <Square className="h-3 w-3 fill-current" /> Stop Voice
                </button>
              )}
            </div>
            <button
              onClick={clearHistory}
              className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.25em] text-muted-foreground transition-colors hover:text-destructive"
            >
              <Trash2 className="h-3 w-3" /> Clear Session
            </button>
          </div>
        </HudPanel>

        <HudPanel title="Session Archive">
          <ThreadList activeId={threadId} />
        </HudPanel>
      </div>

      <div className="col-span-12 lg:col-span-9">
        <HudPanel title="Encrypted Transmission" className="flex h-[70vh] flex-col">
          <div className="flex-1 space-y-3 overflow-y-auto pr-2">
            <AnimatePresence initial={false}>
              {messages.map((m) => {
                const text = messageText(m);
                const isSpeaking = speakingId === m.id;
                return (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] whitespace-pre-wrap rounded-lg px-4 py-2 text-sm leading-relaxed ${
                        m.role === "user"
                          ? "bg-neon/15 neon-border neon-text"
                          : "border border-neon-magenta/40 bg-neon-magenta/10 text-foreground"
                      }`}
                    >
                      <div className="mb-1 flex items-center gap-2 text-[9px] uppercase tracking-[0.3em] opacity-70">
                        {m.role === "user" ? "OPERATOR" : "JARVIS"}
                        {m.role === "assistant" && text && (
                          isSpeaking ? (
                            <button
                              type="button"
                              onClick={haltSpeech}
                              title="Stop speaking"
                              className="inline-flex items-center gap-1 text-destructive hover:opacity-100"
                            >
                              <Square className="h-3 w-3 fill-current" /> STOP
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => playMessage(m.id, text, true)}
                              title="Read aloud"
                              className="hover:text-neon"
                            >
                              <Volume2 className="h-3 w-3" />
                            </button>
                          )
                        )}
                      </div>
                      {text || (
                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                          <Loader2 className="h-3 w-3 animate-spin" /> thinking…
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {status === "submitted" &&
                messages[messages.length - 1]?.role !== "assistant" && (
                  <motion.div
                    key="pending"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex justify-start"
                  >
                    <div className="inline-flex items-center gap-2 rounded-lg border border-neon-magenta/40 bg-neon-magenta/10 px-4 py-2 text-sm text-muted-foreground">
                      <Loader2 className="h-3 w-3 animate-spin" /> JARVIS is thinking…
                    </div>
                  </motion.div>
                )}

              {ptt.listening && ptt.interim && (
                <motion.div
                  key="interim"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-end"
                >
                  <div className="max-w-[80%] rounded-lg border border-dashed border-neon/50 px-4 py-2 text-sm italic text-neon/80">
                    {ptt.interim}
                    <span className="animate-pulse">▌</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={endRef} />
          </div>

          {err && (
            <div className="mt-2 rounded border border-destructive/40 bg-destructive/10 px-3 py-2 text-[11px] text-destructive">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <div className="flex-1">
                  <div className="font-semibold uppercase tracking-[0.2em]">{err.title}</div>
                  <div className="mt-0.5 opacity-90">{err.detail}</div>
                </div>
                <button
                  onClick={() => regenerate()}
                  disabled={busy}
                  className="flex shrink-0 items-center gap-1 rounded border border-destructive/50 px-2 py-1 uppercase tracking-[0.2em] transition-colors hover:bg-destructive/20 disabled:opacity-50"
                >
                  <RefreshCw className="h-3 w-3" /> Retry
                </button>
              </div>
            </div>
          )}

          {ptt.error && (
            <div className="mt-2 rounded border border-neon/40 bg-neon/10 px-3 py-2 text-[11px] neon-text">
              {ptt.error}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit(input);
            }}
            className="mt-3 flex items-center gap-2 border-t border-neon/20 pt-3"
          >
            <button
              type="button"
              onClick={ptt.toggle}
              disabled={!settings.voiceInput || !ptt.supported}
              title={
                !ptt.supported
                  ? "Voice recognition unsupported in this browser"
                  : !settings.voiceInput
                    ? "Enable voice input in Settings"
                    : ptt.listening
                      ? "Stop listening"
                      : "Click to talk"
              }
              className={`grid h-10 w-10 place-items-center rounded-full neon-border transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
                ptt.listening ? "scale-110 bg-neon/20 animate-pulse-ring" : ""
              }`}
            >
              {settings.voiceInput && ptt.supported ? (
                <Mic className="h-4 w-4 neon-text" />
              ) : (
                <MicOff className="h-4 w-4 text-muted-foreground" />
              )}
            </button>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={ptt.listening ? "Listening…" : "Transmit command…"}
              disabled={busy}
              className="flex-1 rounded-full border border-neon/30 bg-input/50 px-4 py-2 text-sm placeholder:text-muted-foreground focus:border-neon focus:outline-none disabled:opacity-60"
            />
            {busy ? (
              <button
                type="button"
                onClick={() => stop()}
                className="grid h-10 w-10 place-items-center rounded-full neon-border bg-destructive/15"
                title="Stop"
              >
                <Square className="h-4 w-4 text-destructive" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="grid h-10 w-10 place-items-center rounded-full neon-border bg-neon/10 disabled:opacity-40"
              >
                <Send className="h-4 w-4 neon-text" />
              </button>
            )}
          </form>
          <div className="mt-2 text-center text-[9px] uppercase tracking-[0.25em] text-muted-foreground/70">
            {ptt.listening
              ? "Listening — click the mic again to transmit"
              : "Click the mic to dictate · Enter to transmit"}
          </div>
        </HudPanel>
      </div>
    </div>
  );
}