import { motion } from "framer-motion";

export function AICore({ size = 320, active = true }: { size?: number; active?: boolean }) {
  return (
    <div
      className="relative grid place-items-center"
      style={{ width: size, height: size }}
    >
      {/* Outer rotating ring */}
      <motion.div
        className="absolute inset-0 rounded-full border border-neon/40"
        style={{
          background:
            "conic-gradient(from 0deg, transparent, var(--color-neon) 20%, transparent 40%, transparent 60%, var(--color-neon-magenta) 80%, transparent)",
          mask: "radial-gradient(circle, transparent 60%, black 61%, black 100%)",
          WebkitMask:
            "radial-gradient(circle, transparent 60%, black 61%, black 100%)",
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
      />
      {/* Middle ring */}
      <motion.div
        className="absolute rounded-full border-2 border-dashed border-neon/50"
        style={{ width: "75%", height: "75%" }}
        animate={{ rotate: -360 }}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
      />
      {/* Radar sweep */}
      <div className="absolute rounded-full overflow-hidden" style={{ width: "60%", height: "60%" }}>
        <div
          className="absolute inset-0 animate-radar origin-center"
          style={{
            background:
              "conic-gradient(from 0deg, color-mix(in oklab, var(--color-neon) 40%, transparent), transparent 25%)",
          }}
        />
        <div className="absolute inset-0 rounded-full border border-neon/40" />
      </div>
      {/* Inner core */}
      <motion.div
        className="relative grid place-items-center rounded-full neon-border"
        style={{
          width: "40%",
          height: "40%",
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--color-neon) 60%, transparent), transparent 70%)",
        }}
        animate={active ? { scale: [1, 1.08, 1] } : {}}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="font-display text-xs neon-text tracking-[0.3em]">JARVIS</div>
      </motion.div>
      {/* Crosshair ticks */}
      {[0, 90, 180, 270].map((deg) => (
        <div
          key={deg}
          className="absolute h-2 w-px bg-neon"
          style={{
            transform: `rotate(${deg}deg) translateY(-${size / 2 - 6}px)`,
            boxShadow: "0 0 6px var(--color-neon)",
          }}
        />
      ))}
    </div>
  );
}
