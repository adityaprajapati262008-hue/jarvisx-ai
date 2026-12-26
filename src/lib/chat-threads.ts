import { useSyncExternalStore } from "react";
import type { UIMessage } from "ai";

export type ChatThread = {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: UIMessage[];
};

const KEY = "jarvisx_chat_threads_v1";
const LEGACY_KEY = "jarvisx_chat_history_v1";

let cache: ChatThread[] | null = null;
const listeners = new Set<() => void>();

export function newId() {
  return `thr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function welcomeMessage(): UIMessage {
  return {
    id: `msg_${Math.random().toString(36).slice(2, 10)}`,
    role: "assistant",
    parts: [
      {
        type: "text",
        text: "Welcome back, Operator. Neural link encrypted. How may I assist?",
      },
    ],
  } as UIMessage;
}

function read(): ChatThread[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ChatThread[];
      if (Array.isArray(parsed)) return parsed;
    }
    // migrate legacy single-conversation history
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const msgs = JSON.parse(legacy) as UIMessage[];
      if (Array.isArray(msgs) && msgs.length) {
        const now = Date.now();
        const thread: ChatThread = {
          id: newId(),
          title: deriveTitle(msgs) ?? "Archived session",
          createdAt: now,
          updatedAt: now,
          messages: msgs,
        };
        localStorage.setItem(KEY, JSON.stringify([thread]));
        localStorage.removeItem(LEGACY_KEY);
        return [thread];
      }
      localStorage.removeItem(LEGACY_KEY);
    }
  } catch {
    /* ignore */
  }
  return [];
}

function write(threads: ChatThread[]) {
  cache = threads;
  try {
    localStorage.setItem(KEY, JSON.stringify(threads));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export function getThreads(): ChatThread[] {
  if (cache === null) cache = read();
  return cache;
}

export function deriveTitle(messages: UIMessage[]): string | null {
  const first = messages.find((m) => m.role === "user");
  if (!first) return null;
  const text = first.parts
    .map((p) => (p.type === "text" ? p.text : ""))
    .join(" ")
    .trim();
  if (!text) return null;
  return text.length > 42 ? `${text.slice(0, 42)}…` : text;
}

export function getThread(id: string): ChatThread | undefined {
  return getThreads().find((t) => t.id === id);
}

export function createThread(): ChatThread {
  const now = Date.now();
  const thread: ChatThread = {
    id: newId(),
    title: "New session",
    createdAt: now,
    updatedAt: now,
    messages: [welcomeMessage()],
  };
  write([thread, ...getThreads()]);
  return thread;
}

export function ensureThread(id: string): ChatThread {
  const existing = getThread(id);
  if (existing) return existing;
  const now = Date.now();
  const thread: ChatThread = {
    id,
    title: "New session",
    createdAt: now,
    updatedAt: now,
    messages: [welcomeMessage()],
  };
  write([thread, ...getThreads()]);
  return thread;
}

export function saveMessages(id: string, messages: UIMessage[]) {
  const threads = getThreads();
  const idx = threads.findIndex((t) => t.id === id);
  if (idx === -1) return;
  const prev = threads[idx];
  const title =
    prev.title === "New session" ? (deriveTitle(messages) ?? prev.title) : prev.title;
  if (
    prev.messages.length === messages.length &&
    title === prev.title &&
    JSON.stringify(prev.messages) === JSON.stringify(messages)
  ) {
    return;
  }
  const next = [...threads];
  next[idx] = { ...prev, title, messages, updatedAt: Date.now() };
  next.sort((a, b) => b.updatedAt - a.updatedAt);
  write(next);
}

export function renameThread(id: string, title: string) {
  const next = getThreads().map((t) => (t.id === id ? { ...t, title } : t));
  write(next);
}

export function deleteThread(id: string) {
  write(getThreads().filter((t) => t.id !== id));
}

export function clearThreadMessages(id: string) {
  const next = getThreads().map((t) =>
    t.id === id
      ? { ...t, title: "New session", messages: [welcomeMessage()], updatedAt: Date.now() }
      : t,
  );
  write(next);
}

export function useThreads(): ChatThread[] {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getThreads,
    () => [],
  );
}
