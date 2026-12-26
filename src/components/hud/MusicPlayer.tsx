import { useState } from "react";
import { Play, Pause, SkipBack, SkipForward, Volume2 } from "lucide-react";

export function MusicPlayer() {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(34);
  return (
    <div className="space-y-3">
      <div>
        <div className="text-sm neon-text font-display">Cyber Dreams</div>
        <div className="text-[10px] tracking-widest uppercase text-muted-foreground">
          Synthwave · Neon Drive
        </div>
      </div>
      <div className="h-1 rounded-full bg-neon/10 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-neon to-neon-magenta transition-all"
          style={{ width: `${progress}%`, boxShadow: "0 0 10px var(--color-neon)" }}
        />
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button className="text-neon hover:text-neon-magenta">
            <SkipBack className="h-4 w-4" />
          </button>
          <button
            onClick={() => setPlaying((p) => !p)}
            className="grid place-items-center h-9 w-9 rounded-full neon-border"
          >
            {playing ? <Pause className="h-4 w-4 neon-text" /> : <Play className="h-4 w-4 neon-text" />}
          </button>
          <button className="text-neon hover:text-neon-magenta">
            <SkipForward className="h-4 w-4" />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <Volume2 className="h-3 w-3 text-muted-foreground" />
          <input
            type="range"
            value={progress}
            onChange={(e) => setProgress(+e.target.value)}
            className="w-20 accent-[var(--color-neon)]"
          />
        </div>
      </div>
    </div>
  );
}
