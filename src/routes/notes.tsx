import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2 } from "lucide-react";
import { HudPanel } from "@/components/hud/HudPanel";
import { DraggableWindow } from "@/components/hud/DraggableWindow";

export const Route = createFileRoute("/notes")({
  head: () => ({ meta: [{ title: "JARVIS X — Data Notes" }] }),
  component: NotesPage,
});

type Note = { id: number; title: string; body: string };

const KEY = "jarvisx_notes_v1";

function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [floating, setFloating] = useState<Note | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setNotes(JSON.parse(raw));
      else
        setNotes([
          { id: 1, title: "Mission Briefing", body: "Calibrate the neural lattice at 0800." },
          { id: 2, title: "Idea", body: "Holographic projection — try lower frequency." },
        ]);
    } catch {/* ignore */}
  }, []);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(notes));
  }, [notes]);

  const add = () =>
    setNotes((n) => [
      { id: Date.now(), title: "New Transmission", body: "" },
      ...n,
    ]);
  const update = (id: number, patch: Partial<Note>) =>
    setNotes((n) => n.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const remove = (id: number) => setNotes((n) => n.filter((x) => x.id !== id));

  return (
    <div className="relative">
      <HudPanel
        title="Data Vault"
        right={
          <button
            onClick={add}
            className="flex items-center gap-1 text-[10px] tracking-[0.25em] uppercase neon-text hover:text-neon-magenta"
          >
            <Plus className="h-3 w-3" /> New
          </button>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <AnimatePresence>
            {notes.map((n) => (
              <motion.div
                key={n.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="glass rounded-lg p-3 group"
                onDoubleClick={() => setFloating(n)}
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    value={n.title}
                    onChange={(e) => update(n.id, { title: e.target.value })}
                    className="flex-1 bg-transparent text-sm neon-text font-display focus:outline-none"
                  />
                  <button onClick={() => remove(n.id)} className="opacity-50 hover:opacity-100">
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </button>
                </div>
                <textarea
                  value={n.body}
                  onChange={(e) => update(n.id, { body: e.target.value })}
                  rows={5}
                  placeholder="Encode message…"
                  className="mt-2 w-full resize-none bg-transparent text-xs text-muted-foreground focus:text-foreground focus:outline-none"
                />
                <div className="mt-1 text-[9px] tracking-[0.25em] uppercase text-muted-foreground/60">
                  Double-click to detach
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </HudPanel>

      {floating && (
        <div className="pointer-events-none fixed inset-0 z-50">
          <div className="pointer-events-auto">
            <DraggableWindow
              title={floating.title}
              onClose={() => setFloating(null)}
              initialX={120}
              initialY={120}
              width={320}
            >
              <div className="text-xs whitespace-pre-wrap text-foreground">
                {floating.body || "—"}
              </div>
            </DraggableWindow>
          </div>
        </div>
      )}
    </div>
  );
}
