import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { HudPanel } from "@/components/hud/HudPanel";

export const Route = createFileRoute("/calculator")({
  head: () => ({ meta: [{ title: "JARVIS X — Calc Module" }] }),
  component: CalcPage,
});

const keys = [
  "C", "(", ")", "/",
  "7", "8", "9", "*",
  "4", "5", "6", "-",
  "1", "2", "3", "+",
  "0", ".", "⌫", "=",
];

function CalcPage() {
  const [expr, setExpr] = useState("");
  const [result, setResult] = useState("0");

  const press = (k: string) => {
    if (k === "C") {
      setExpr("");
      setResult("0");
      return;
    }
    if (k === "⌫") {
      setExpr((e) => e.slice(0, -1));
      return;
    }
    if (k === "=") {
      try {
        const safe = expr.replace(/[^0-9+\-*/().\s]/g, "");
        // eslint-disable-next-line no-new-func
        const v = Function(`"use strict"; return (${safe})`)();
        setResult(String(v));
      } catch {
        setResult("ERR");
      }
      return;
    }
    setExpr((e) => e + k);
  };

  return (
    <div className="mx-auto max-w-md">
      <HudPanel title="Quantum Calculator">
        <div className="rounded-md bg-black/40 neon-border p-4 text-right">
          <div className="font-mono text-xs text-muted-foreground min-h-[1rem] truncate">
            {expr || "_"}
          </div>
          <div className="font-mono text-3xl neon-text mt-1 truncate">{result}</div>
        </div>
        <div className="mt-4 grid grid-cols-4 gap-2">
          {keys.map((k) => {
            const isOp = ["/", "*", "-", "+", "="].includes(k);
            const isClear = k === "C" || k === "⌫";
            return (
              <button
                key={k}
                onClick={() => press(k)}
                className={`rounded-md py-3 text-lg font-display transition-all neon-border ${
                  isOp
                    ? "bg-neon/15 neon-text"
                    : isClear
                      ? "bg-destructive/15 text-destructive border-destructive/40"
                      : "hover:bg-neon/10 text-foreground"
                }`}
              >
                {k}
              </button>
            );
          })}
        </div>
      </HudPanel>
    </div>
  );
}
