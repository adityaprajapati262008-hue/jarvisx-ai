import { Link, useNavigate } from "@tanstack/react-router";
import { MessageSquarePlus, Trash2 } from "lucide-react";
import {
  createThread,
  deleteThread,
  getThreads,
  useThreads,
  type ChatThread,
} from "@/lib/chat-threads";

function when(ts: number) {
  const d = new Date(ts);
  const today = new Date();
  const sameDay = d.toDateString() === today.toDateString();
  return sameDay
    ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString([], { month: "short", day: "2-digit" });
}

export function ThreadList({ activeId }: { activeId: string }) {
  const threads = useThreads();
  const navigate = useNavigate();

  const onNew = () => {
    const t = createThread();
    navigate({ to: "/chat/$threadId", params: { threadId: t.id } });
  };

  const onDelete = (t: ChatThread) => {
    deleteThread(t.id);
    if (t.id === activeId) {
      const next = getThreads()[0] ?? createThread();
      navigate({ to: "/chat/$threadId", params: { threadId: next.id }, replace: true });
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={onNew}
        className="flex items-center justify-center gap-2 rounded-md neon-border bg-neon/10 px-3 py-2 text-[10px] uppercase tracking-[0.25em] neon-text transition-colors hover:bg-neon/20"
      >
        <MessageSquarePlus className="h-3.5 w-3.5" /> New Session
      </button>

      <div className="max-h-[38vh] space-y-1 overflow-y-auto pr-1 lg:max-h-[46vh]">
        {threads.length === 0 && (
          <div className="px-2 py-3 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            No archived sessions
          </div>
        )}
        {threads.map((t) => {
          const active = t.id === activeId;
          return (
            <div
              key={t.id}
              className={`group flex items-center gap-1 rounded-md border px-2 py-1.5 transition-colors ${
                active
                  ? "border-neon/60 bg-neon/10"
                  : "border-neon/15 hover:border-neon/40 hover:bg-neon/5"
              }`}
            >
              <Link
                to="/chat/$threadId"
                params={{ threadId: t.id }}
                className="min-w-0 flex-1 text-left"
              >
                <div
                  className={`truncate text-xs ${active ? "neon-text" : "text-foreground"}`}
                >
                  {t.title}
                </div>
                <div className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                  {when(t.updatedAt)} · {t.messages.length} msg
                </div>
              </Link>
              <button
                onClick={() => onDelete(t)}
                title="Delete session"
                className="shrink-0 p-1 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
