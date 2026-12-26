import { useEffect, useState } from "react";

export function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const time = now.toLocaleTimeString("en-US", { hour12: false });
  const date = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return (
    <div className="text-center">
      <div className="font-mono text-4xl md:text-5xl tracking-widest neon-text tabular-nums">
        {time}
      </div>
      <div className="mt-1 text-[10px] tracking-[0.3em] text-muted-foreground uppercase">
        {date}
      </div>
    </div>
  );
}
