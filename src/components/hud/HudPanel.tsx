import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function HudPanel({
  title,
  children,
  className,
  right,
}: {
  title?: string;
  children: ReactNode;
  className?: string;
  right?: ReactNode;
}) {
  return (
    <div className={cn("glass relative rounded-lg p-4", className)}>
      {/* Corner accents */}
      <span className="absolute -top-px -left-px h-3 w-3 border-t-2 border-l-2 border-neon" />
      <span className="absolute -top-px -right-px h-3 w-3 border-t-2 border-r-2 border-neon" />
      <span className="absolute -bottom-px -left-px h-3 w-3 border-b-2 border-l-2 border-neon" />
      <span className="absolute -bottom-px -right-px h-3 w-3 border-b-2 border-r-2 border-neon" />
      {title && (
        <div className="mb-3 flex items-center justify-between border-b border-neon/20 pb-2">
          <h3 className="text-xs font-display tracking-[0.25em] neon-text uppercase">
            {title}
          </h3>
          {right}
        </div>
      )}
      {children}
    </div>
  );
}
