import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, MessageSquare, StickyNote, Calculator, Settings } from "lucide-react";

const items = [
  { to: "/", label: "Dashboard", Icon: LayoutDashboard },
  { to: "/chat", label: "AI Chat", Icon: MessageSquare },
  { to: "/notes", label: "Notes", Icon: StickyNote },
  { to: "/calculator", label: "Calc", Icon: Calculator },
  { to: "/settings", label: "Settings", Icon: Settings },
] as const;

export function Nav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="glass mx-auto mb-6 flex w-fit items-center gap-1 rounded-full px-2 py-1.5">
      {items.map(({ to, label, Icon }) => {
        const active = path === to;
        return (
          <Link
            key={to}
            to={to}
            className={`group relative flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-display tracking-[0.2em] uppercase transition-all ${
              active
                ? "bg-neon/15 neon-text neon-border"
                : "text-muted-foreground hover:text-neon"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
