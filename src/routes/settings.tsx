import { createFileRoute } from "@tanstack/react-router";
import { HudPanel } from "@/components/hud/HudPanel";
import { speak } from "@/lib/speech";
import { setSettings, useSettings, useVoices, defaultSettings } from "@/lib/settings";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "JARVIS X — Configuration" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const s = useSettings();
  const voices = useVoices();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <HudPanel title="Operator Profile">
        <label className="block text-[10px] tracking-[0.25em] uppercase text-muted-foreground mb-1">
          Callsign
        </label>
        <input
          value={s.operator}
          onChange={(e) => setSettings({ operator: e.target.value })}
          className="w-full rounded-md bg-input/50 border border-neon/30 px-3 py-2 text-sm focus:outline-none focus:border-neon"
        />
        <div className="mt-4 text-[10px] tracking-[0.25em] uppercase text-muted-foreground">
          Status: <span className="neon-text">Authenticated</span>
        </div>
      </HudPanel>

      <HudPanel title="Interface">
        <Toggle
          label="Voice Recognition"
          on={s.voiceInput}
          onChange={(v) => setSettings({ voiceInput: v })}
        />
        <Toggle
          label="Text-to-Speech"
          on={s.tts}
          onChange={(v) => setSettings({ tts: v })}
        />
        <Toggle
          label="Ambient Particles"
          on={s.particles}
          onChange={(v) => setSettings({ particles: v })}
        />
        <button
          onClick={() => setSettings(defaultSettings)}
          className="mt-3 w-full rounded-md py-2 text-[11px] tracking-[0.3em] uppercase neon-border text-muted-foreground hover:text-neon hover:bg-neon/10"
        >
          Reset to Defaults
        </button>
      </HudPanel>

      <HudPanel title="Voice Synthesis" className="md:col-span-2">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-[10px] tracking-[0.25em] uppercase text-muted-foreground mb-1">
              Voice
            </label>
            <select
              value={s.ttsVoiceURI ?? ""}
              disabled={!s.tts}
              onChange={(e) => setSettings({ ttsVoiceURI: e.target.value || null })}
              className="w-full rounded-md bg-input/80 border border-neon/30 px-2 py-2 text-xs focus:outline-none focus:border-neon disabled:opacity-50"
            >
              <option value="">System Default</option>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
            {voices.length === 0 && (
              <div className="mt-1 text-[10px] text-muted-foreground">
                No voices detected in this browser.
              </div>
            )}
          </div>
          <Slider
            label={`Rate · ${s.ttsRate.toFixed(2)}`}
            value={s.ttsRate}
            min={0.5}
            max={2}
            step={0.05}
            disabled={!s.tts}
            onChange={(v) => setSettings({ ttsRate: v })}
          />
          <Slider
            label={`Pitch · ${s.ttsPitch.toFixed(2)}`}
            value={s.ttsPitch}
            min={0}
            max={2}
            step={0.05}
            disabled={!s.tts}
            onChange={(v) => setSettings({ ttsPitch: v })}
          />
        </div>
        <button
          disabled={!s.tts}
          onClick={() =>
            speak(`Voice diagnostics nominal. Greetings ${s.operator}, JARVIS X at your service.`)
          }
          className="mt-4 w-full rounded-md py-2 text-[11px] tracking-[0.3em] uppercase neon-border neon-text hover:bg-neon/10 disabled:opacity-40"
        >
          Test Voice
        </button>
      </HudPanel>

      <HudPanel title="System Info" className="md:col-span-2">
        <dl className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          {[
            ["Version", "4.2.1"],
            ["Build", "neon-grid-9821"],
            ["Engine", "React 19 / TS"],
            ["Status", "Online"],
          ].map(([k, v]) => (
            <div key={k} className="rounded border border-neon/20 p-3">
              <dt className="text-[9px] tracking-[0.3em] uppercase text-muted-foreground">
                {k}
              </dt>
              <dd className="mt-1 neon-text font-display">{v}</dd>
            </div>
          ))}
        </dl>
      </HudPanel>
    </div>
  );
}

function Toggle({
  label,
  on,
  onChange,
}: {
  label: string;
  on: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between py-2 cursor-pointer">
      <span className="text-xs tracking-[0.2em] uppercase">{label}</span>
      <button
        type="button"
        onClick={() => onChange(!on)}
        className={`relative h-5 w-10 rounded-full border transition-colors ${
          on ? "bg-neon/30 border-neon" : "bg-input/50 border-neon/30"
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-neon transition-transform ${
            on ? "translate-x-5" : "translate-x-0.5"
          }`}
          style={{ boxShadow: "0 0 8px var(--color-neon)" }}
        />
      </button>
    </label>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  disabled,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="block text-[10px] tracking-[0.25em] uppercase text-muted-foreground mb-1">
        {label}
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(+e.target.value)}
        className="w-full accent-[var(--color-neon)] disabled:opacity-40"
      />
    </div>
  );
}
