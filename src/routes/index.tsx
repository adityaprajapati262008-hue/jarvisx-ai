import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Search, Youtube, Mic, Power, Cpu, Activity, Radio } from "lucide-react";
import { AICore } from "@/components/hud/AICore";
import { HudPanel } from "@/components/hud/HudPanel";
import { Clock } from "@/components/hud/Clock";
import { Weather } from "@/components/hud/Weather";
import { MusicPlayer } from "@/components/hud/MusicPlayer";
import { createRecognizer, speak } from "@/lib/speech";
import { useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "JARVIS X — Command Deck" }] }),
  component: Dashboard,
});

function Dashboard() {
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");

  const startListening = () => {
    const rec = createRecognizer();
    if (!rec) {
      speak("Voice recognition not supported in this browser.");
      return;
    }
    setListening(true);
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setHeard(text);
      speak(`You said: ${text}`);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.start();
  };

  return (
    <div className="grid grid-cols-12 gap-4">
      {/* Left column */}
      <div className="col-span-12 md:col-span-3 space-y-4">
        <HudPanel title="Chronometer">
          <Clock />
        </HudPanel>
        <HudPanel title="Atmosphere">
          <Weather />
        </HudPanel>
        <HudPanel title="System Vitals">
          <Stat label="CPU Load" value={42} Icon={Cpu} />
          <Stat label="Neural Net" value={88} Icon={Activity} />
          <Stat label="Signal" value={73} Icon={Radio} />
        </HudPanel>
      </div>

      {/* Center: AI Core */}
      <div className="col-span-12 md:col-span-6">
        <HudPanel title="Core // Holographic Interface" className="h-full">
          <div className="flex flex-col items-center justify-center gap-6 py-6">
            <AICore size={340} />
            <div className="text-center">
              <div className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground">
                {listening ? "Listening…" : "Idle · Awaiting Command"}
              </div>
              {heard && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-sm neon-text"
                >
                  "{heard}"
                </motion.div>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Action onClick={startListening} active={listening} Icon={Mic} label="Voice" />
              <Action
                onClick={() => speak("All systems nominal. JARVIS X online.")}
                Icon={Power}
                label="Greet"
              />
              <Action
                onClick={() => window.open("https://www.google.com", "_blank")}
                Icon={Search}
                label="Google"
              />
              <Action
                onClick={() => window.open("https://www.youtube.com", "_blank")}
                Icon={Youtube}
                label="YouTube"
              />
            </div>
          </div>
        </HudPanel>
      </div>

      {/* Right column */}
      <div className="col-span-12 md:col-span-3 space-y-4">
        <HudPanel title="Audio Module">
          <MusicPlayer />
        </HudPanel>
        <HudPanel title="Recon Log">
          <ul className="space-y-1.5 font-mono text-[11px] text-muted-foreground">
            <li>▸ Diagnostics complete</li>
            <li>▸ Encryption layer up</li>
            <li>▸ 12 satellites linked</li>
            <li className="text-neon">▸ Awaiting operator</li>
          </ul>
        </HudPanel>
        <HudPanel title="Quick Launch">
          <div className="grid grid-cols-2 gap-2">
            <QuickLink href="https://github.com" label="GITHUB" />
            <QuickLink href="https://maps.google.com" label="MAPS" />
            <QuickLink href="https://gmail.com" label="MAIL" />
            <QuickLink href="https://chat.openai.com" label="GPT" />
          </div>
        </HudPanel>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  Icon,
}: {
  label: string;
  value: number;
  Icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="mb-3 last:mb-0">
      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Icon className="h-3 w-3 text-neon" /> {label}
        </span>
        <span className="neon-text">{value}%</span>
      </div>
      <div className="mt-1 h-1 rounded-full bg-neon/10 overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-neon to-neon-magenta"
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          style={{ boxShadow: "0 0 8px var(--color-neon)" }}
        />
      </div>
    </div>
  );
}

function Action({
  onClick,
  Icon,
  label,
  active,
}: {
  onClick: () => void;
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`group flex items-center gap-2 rounded-full px-4 py-2 text-[11px] font-display tracking-[0.25em] uppercase transition-all neon-border ${
        active ? "bg-neon/20 animate-pulse-ring" : "hover:bg-neon/10"
      }`}
    >
      <Icon className="h-3.5 w-3.5 neon-text" />
      <span className="neon-text">{label}</span>
    </button>
  );
}

function QuickLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="rounded border border-neon/30 px-2 py-2 text-center text-[10px] tracking-[0.25em] uppercase neon-text hover:bg-neon/10 transition-colors"
    >
      {label}
    </a>
  );
}
