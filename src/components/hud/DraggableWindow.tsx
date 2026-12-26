import { motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

const KEY_PREFIX = "jarvisx_winpos_v1:";

export function DraggableWindow({
  id,
  title,
  children,
  onClose,
  initialX = 40,
  initialY = 40,
  width = 320,
}: {
  id?: string;
  title: string;
  children: ReactNode;
  onClose?: () => void;
  initialX?: number;
  initialY?: number;
  width?: number;
}) {
  const storageKey = id ? KEY_PREFIX + id : null;
  const [pos, setPos] = useState<{ x: number; y: number }>(() => {
    if (typeof window === "undefined" || !storageKey) return { x: initialX, y: initialY };
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) return JSON.parse(raw);
    } catch {/* ignore */}
    return { x: initialX, y: initialY };
  });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(pos));
    } catch {/* ignore */}
  }, [pos, storageKey]);

  return (
    <motion.div
      ref={ref}
      drag
      dragMomentum={false}
      dragElastic={0}
      initial={{ x: pos.x, y: pos.y, opacity: 0, scale: 0.95 }}
      animate={{ x: pos.x, y: pos.y, opacity: 1, scale: 1 }}
      onDragEnd={(_, info) =>
        setPos((p) => ({ x: p.x + info.offset.x, y: p.y + info.offset.y }))
      }
      className="absolute glass rounded-lg shadow-2xl"
      style={{ width }}
    >
      <div className="flex items-center justify-between border-b border-neon/30 px-3 py-2 cursor-move">
        <span className="text-[10px] tracking-[0.25em] uppercase neon-text font-display">
          {title}
        </span>
        {onClose && (
          <button
            onClick={onClose}
            className="text-neon hover:text-neon-magenta transition-colors"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>
      <div className="p-3">{children}</div>
    </motion.div>
  );
}
